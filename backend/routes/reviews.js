const express = require("express");
const pool = require("../db");
const { authenticateCustomer } = require("../middleware/customer-auth");

const router = express.Router();
const allowedFields = new Set(["bookId", "rating", "title", "reviewText"]);

function isPositiveId(value) {
  return typeof value === "string"
    && /^[1-9]\d*$/.test(value)
    && Number.isSafeInteger(Number(value));
}

function validateReviewInput(body, partial) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object." };
  }
  const fields = Object.keys(body);
  const unsupportedField = fields.find((field) => !allowedFields.has(field));
  if (unsupportedField) {
    return { error: `Unsupported review field: ${unsupportedField}.` };
  }
  if (partial && fields.length === 0) {
    return { error: "At least one review field must be provided." };
  }
  if (partial && Object.prototype.hasOwnProperty.call(body, "bookId")) {
    return { error: "A review cannot be moved to another book." };
  }
  if (!partial && !Object.prototype.hasOwnProperty.call(body, "bookId")) {
    return { error: "bookId is required." };
  }

  const values = {};
  if (Object.prototype.hasOwnProperty.call(body, "bookId")) {
    if (!Number.isSafeInteger(body.bookId) || body.bookId < 1) {
      return { error: "bookId must be a positive integer." };
    }
    values.book_id = body.bookId;
  }
  if (Object.prototype.hasOwnProperty.call(body, "rating")) {
    if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
      return { error: "rating must be a whole number between 1 and 5." };
    }
    values.rating = body.rating;
  } else if (!partial) {
    return { error: "rating is required." };
  }

  if (Object.prototype.hasOwnProperty.call(body, "title")) {
    if (body.title !== null && typeof body.title !== "string") {
      return { error: "title must be a string or null." };
    }
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (title.length > 180) {
      return { error: "title must be no more than 180 characters." };
    }
    values.title = title || null;
  } else if (!partial) {
    values.title = null;
  }

  if (Object.prototype.hasOwnProperty.call(body, "reviewText")) {
    if (typeof body.reviewText !== "string") {
      return { error: "reviewText must be a string." };
    }
    const reviewText = body.reviewText.trim();
    if (!reviewText || reviewText.length > 5000) {
      return { error: "reviewText must contain 1 to 5000 characters." };
    }
    values.review_text = reviewText;
  } else if (!partial) {
    return { error: "reviewText is required." };
  }

  return { values };
}

function handleDatabaseError(res, error, operation) {
  console.error(`${operation} failed:`, error.message);
  return res.status(500).json({
    success: false,
    message: "A database error occurred while processing your review.",
  });
}

router.get("/", authenticateCustomer, async (req, res) => {
  try {
    const [reviews] = await pool.execute(
      `SELECT r.review_id, r.book_id, b.title AS book_title, b.author,
         r.rating, r.title, r.review_text, r.is_approved,
         DATE_FORMAT(r.created_at, '%Y-%m-%d %H:%i:%s') AS created_at,
         DATE_FORMAT(r.updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
       FROM reviews r
       JOIN books b ON b.book_id = r.book_id
       WHERE r.customer_id = ?
       ORDER BY r.updated_at DESC, r.review_id DESC`,
      [req.customer.customer_id],
    );
    return res.json({ success: true, reviews });
  } catch (error) {
    return handleDatabaseError(res, error, "Listing customer reviews");
  }
});

router.post("/", authenticateCustomer, async (req, res) => {
  const { values, error } = validateReviewInput(req.body, false);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  try {
    const [books] = await pool.execute(
      "SELECT book_id FROM books WHERE book_id = ? AND is_active = TRUE",
      [values.book_id],
    );
    if (books.length === 0) {
      return res.status(404).json({ success: false, message: "Book not found." });
    }
    const [result] = await pool.execute(
      `INSERT INTO reviews (customer_id, book_id, rating, title, review_text, is_approved)
       VALUES (?, ?, ?, ?, ?, FALSE)`,
      [
        req.customer.customer_id,
        values.book_id,
        values.rating,
        values.title,
        values.review_text,
      ],
    );
    const [[review]] = await pool.execute(
      `SELECT review_id, book_id, rating, title, review_text, is_approved,
         DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at,
         DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
       FROM reviews
       WHERE review_id = ? AND customer_id = ?`,
      [result.insertId, req.customer.customer_id],
    );
    return res.status(201).json({
      success: true,
      message: "Your review has been submitted for moderation.",
      review,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this book. Edit your existing review instead.",
      });
    }
    return handleDatabaseError(res, error, "Creating customer review");
  }
});

router.patch("/:reviewId", authenticateCustomer, async (req, res) => {
  if (!isPositiveId(req.params.reviewId)) {
    return res.status(400).json({
      success: false,
      message: "reviewId must be a positive integer.",
    });
  }
  const { values, error } = validateReviewInput(req.body, true);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  try {
    const fields = Object.keys(values);
    await pool.execute(
      `UPDATE reviews
       SET ${fields.map((field) => `\`${field}\` = ?`).join(", ")},
         is_approved = FALSE
       WHERE review_id = ? AND customer_id = ?`,
      [...Object.values(values), req.params.reviewId, req.customer.customer_id],
    );
    const [reviews] = await pool.execute(
      `SELECT review_id, book_id, rating, title, review_text, is_approved,
         DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at,
         DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
       FROM reviews
       WHERE review_id = ? AND customer_id = ?`,
      [req.params.reviewId, req.customer.customer_id],
    );
    if (reviews.length === 0) {
      return res.status(404).json({ success: false, message: "Review not found." });
    }
    return res.json({
      success: true,
      message: "Your review has been updated and submitted for moderation.",
      review: reviews[0],
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "You already have a review for that book.",
      });
    }
    return handleDatabaseError(res, error, "Updating customer review");
  }
});

router.delete("/:reviewId", authenticateCustomer, async (req, res) => {
  if (!isPositiveId(req.params.reviewId)) {
    return res.status(400).json({
      success: false,
      message: "reviewId must be a positive integer.",
    });
  }

  try {
    const [result] = await pool.execute(
      "DELETE FROM reviews WHERE review_id = ? AND customer_id = ?",
      [req.params.reviewId, req.customer.customer_id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Review not found." });
    }
    return res.json({ success: true, message: "Your review has been deleted." });
  } catch (error) {
    return handleDatabaseError(res, error, "Deleting customer review");
  }
});

module.exports = router;

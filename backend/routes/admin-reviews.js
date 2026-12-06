const express = require("express");
const pool = require("../db");
const { authenticateAdmin } = require("../middleware/admin-auth");

const router = express.Router();
const REVIEW_STATUSES = new Set(["all", "pending", "approved"]);

function isPositiveReviewId(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

function validPage(value, fallback, maximum) {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value) || Number(value) > maximum) {
    return null;
  }
  return Number(value);
}

function serializeReview(review) {
  return {
    reviewId: Number(review.review_id),
    bookId: Number(review.book_id),
    bookTitle: review.book_title,
    reviewerName: review.reviewer_name,
    reviewerEmail: review.reviewer_email,
    rating: Number(review.rating),
    title: review.title,
    reviewText: review.review_text,
    isApproved: Boolean(Number(review.is_approved)),
    createdAt: review.created_at,
    updatedAt: review.updated_at,
  };
}

router.get("/", authenticateAdmin, async (req, res) => {
  const page = validPage(req.query.page, 1, 1000000);
  const perPage = validPage(req.query.perPage, 20, 100);
  const status = req.query.status === undefined ? "pending" : req.query.status;
  const search = req.query.q === undefined ? "" : req.query.q;
  if (page === null || perPage === null) {
    return res.status(400).json({
      success: false,
      message: "page must be positive and perPage must be between 1 and 100.",
    });
  }
  if (typeof status !== "string" || !REVIEW_STATUSES.has(status)) {
    return res.status(400).json({
      success: false,
      message: "status must be one of: all, pending, approved.",
    });
  }
  if (typeof search !== "string" || search.trim().length > 100) {
    return res.status(400).json({
      success: false,
      message: "q must be a search term no longer than 100 characters.",
    });
  }

  const conditions = [];
  const parameters = [];
  if (status !== "all") {
    conditions.push("r.is_approved = ?");
    parameters.push(status === "approved");
  }
  if (search.trim()) {
    const pattern = `%${search.trim()}%`;
    conditions.push(`(
      b.title LIKE ?
      OR CONCAT_WS(' ', c.first_name, c.last_name) LIKE ?
      OR c.email LIKE ?
      OR r.title LIKE ?
      OR r.review_text LIKE ?
    )`);
    parameters.push(pattern, pattern, pattern, pattern, pattern);
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const offset = (page - 1) * perPage;

  try {
    const [[countRows], [reviews]] = await Promise.all([
      pool.execute(
        `SELECT COUNT(*) AS total
         FROM reviews r
         JOIN customers c ON c.customer_id = r.customer_id
         JOIN books b ON b.book_id = r.book_id
         ${whereClause}`,
        parameters,
      ),
      pool.execute(
        `SELECT r.review_id, r.book_id, b.title AS book_title,
           CONCAT_WS(' ', c.first_name, c.last_name) AS reviewer_name,
           c.email AS reviewer_email, r.rating, r.title, r.review_text,
           r.is_approved,
           DATE_FORMAT(r.created_at, '%Y-%m-%d %H:%i:%s') AS created_at,
           DATE_FORMAT(r.updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
         FROM reviews r
         JOIN customers c ON c.customer_id = r.customer_id
         JOIN books b ON b.book_id = r.book_id
         ${whereClause}
         ORDER BY r.is_approved ASC, r.created_at DESC, r.review_id DESC
         LIMIT ? OFFSET ?`,
        [...parameters, perPage, offset],
      ),
    ]);

    return res.set("Cache-Control", "no-store").json({
      success: true,
      reviews: reviews.map(serializeReview),
      pagination: {
        page,
        perPage,
        total: Number(countRows[0].total),
        totalPages: Math.ceil(Number(countRows[0].total) / perPage),
      },
    });
  } catch (error) {
    console.error("Loading administrator reviews failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load reviews at this time.",
    });
  }
});

router.patch("/:reviewId/status", authenticateAdmin, async (req, res) => {
  if (!isPositiveReviewId(req.params.reviewId)) {
    return res.status(400).json({ success: false, message: "reviewId must be a positive integer." });
  }
  if (
    !req.body
    || typeof req.body !== "object"
    || Array.isArray(req.body)
    || Object.keys(req.body).length !== 1
    || !["approved", "pending"].includes(req.body.status)
  ) {
    return res.status(400).json({
      success: false,
      message: "Request body must contain only a status of approved or pending.",
    });
  }

  try {
    const [existingReviews] = await pool.execute(
      "SELECT review_id FROM reviews WHERE review_id = ? LIMIT 1",
      [req.params.reviewId],
    );
    if (existingReviews.length === 0) {
      return res.status(404).json({ success: false, message: "Review not found." });
    }

    const isApproved = req.body.status === "approved";
    await pool.execute(
      "UPDATE reviews SET is_approved = ? WHERE review_id = ?",
      [isApproved, req.params.reviewId],
    );
    return res.json({
      success: true,
      message: isApproved ? "Review approved and published." : "Review returned to pending moderation.",
      reviewId: Number(req.params.reviewId),
      status: isApproved ? "approved" : "pending",
    });
  } catch (error) {
    console.error("Updating administrator review status failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update the review status at this time.",
    });
  }
});

router.delete("/:reviewId", authenticateAdmin, async (req, res) => {
  if (!isPositiveReviewId(req.params.reviewId)) {
    return res.status(400).json({ success: false, message: "reviewId must be a positive integer." });
  }

  try {
    const [result] = await pool.execute(
      "DELETE FROM reviews WHERE review_id = ?",
      [req.params.reviewId],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Review not found." });
    }
    return res.json({ success: true, message: "Review deleted." });
  } catch (error) {
    console.error("Deleting administrator review failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to delete the review at this time.",
    });
  }
});

module.exports = router;

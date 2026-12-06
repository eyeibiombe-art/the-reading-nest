const express = require("express");
const pool = require("../db");
const { authenticateCustomer } = require("../middleware/customer-auth");

const router = express.Router();

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isValidBookId(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

function handleDatabaseError(res, error, operation) {
  console.error(`${operation} failed:`, error.message);
  return res.status(500).json({
    success: false,
    message: "A database error occurred while processing your wishlist.",
  });
}

async function getWishlist(customerId) {
  const [books] = await pool.execute(
    `SELECT b.book_id, b.title, b.author, b.isbn, b.price, b.currency,
       b.cover_image_url, b.stock_quantity, b.is_active,
       c.category_id, c.name AS category_name,
       DATE_FORMAT(w.created_at, '%Y-%m-%d %H:%i:%s') AS saved_at
     FROM wishlist w
     JOIN books b ON b.book_id = w.book_id
     JOIN categories c ON c.category_id = b.category_id
     WHERE w.customer_id = ?
     ORDER BY w.created_at DESC, b.title ASC`,
    [customerId],
  );

  return books.map((book) => ({
    id: book.book_id,
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    price: Number(book.price),
    currency: book.currency,
    coverImageUrl: book.cover_image_url,
    stockQuantity: book.stock_quantity,
    isAvailable: Boolean(book.is_active) && book.stock_quantity > 0,
    category: {
      id: book.category_id,
      name: book.category_name,
    },
    savedAt: book.saved_at,
  }));
}

router.get("/", authenticateCustomer, async (req, res) => {
  try {
    const books = await getWishlist(req.customer.customer_id);
    return res.json({
      success: true,
      wishlist: {
        count: books.length,
        books,
      },
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Reading customer wishlist");
  }
});

router.post("/items", authenticateCustomer, async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      message: "Request body must be a JSON object.",
    });
  }
  const unsupportedField = Object.keys(body).find((field) => field !== "bookId");
  if (unsupportedField) {
    return res.status(400).json({
      success: false,
      message: `Unsupported wishlist field: ${unsupportedField}.`,
    });
  }
  if (!isPositiveInteger(body.bookId)) {
    return res.status(400).json({
      success: false,
      message: "bookId must be a positive integer.",
    });
  }

  try {
    const [availableBooks] = await pool.execute(
      "SELECT book_id FROM books WHERE book_id = ? AND is_active = TRUE",
      [body.bookId],
    );
    if (availableBooks.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Book not found or unavailable.",
      });
    }

    const [result] = await pool.execute(
      "INSERT IGNORE INTO wishlist (customer_id, book_id) VALUES (?, ?)",
      [req.customer.customer_id, body.bookId],
    );
    const books = await getWishlist(req.customer.customer_id);
    return res.status(result.affectedRows === 1 ? 201 : 200).json({
      success: true,
      message: result.affectedRows === 1 ? "Book saved to your wishlist." : "Book is already in your wishlist.",
      wishlist: {
        count: books.length,
        books,
      },
    });
  } catch (error) {
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }
    return handleDatabaseError(res, error, "Adding book to wishlist");
  }
});

router.delete("/items/:bookId", authenticateCustomer, async (req, res) => {
  if (!isValidBookId(req.params.bookId)) {
    return res.status(400).json({
      success: false,
      message: "bookId must be a positive integer.",
    });
  }

  try {
    const [result] = await pool.execute(
      "DELETE FROM wishlist WHERE customer_id = ? AND book_id = ?",
      [req.customer.customer_id, req.params.bookId],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Book is not in your wishlist.",
      });
    }

    const books = await getWishlist(req.customer.customer_id);
    return res.json({
      success: true,
      message: "Book removed from your wishlist.",
      wishlist: {
        count: books.length,
        books,
      },
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Removing book from wishlist");
  }
});

module.exports = router;

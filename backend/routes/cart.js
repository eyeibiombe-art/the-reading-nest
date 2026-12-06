const express = require("express");
const pool = require("../db");
const { authenticateCustomer } = require("../middleware/customer-auth");

const router = express.Router();
const MAX_ITEM_QUANTITY = 999;
const FREE_SHIPPING_THRESHOLD_KOBO = 6000000;
const SHIPPING_FEE_KOBO = 595000;

function toKobo(amount) {
  return Math.round(Number(amount) * 100);
}

function fromKobo(amount) {
  return Number((amount / 100).toFixed(2));
}

function positiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function invalidBody(body) {
  return !body || typeof body !== "object" || Array.isArray(body);
}

async function readCart(executor, customerId) {
  const [rows] = await executor.execute(
    `SELECT ci.book_id, ci.quantity, b.title, b.author, b.price, b.currency,
       b.isbn, b.cover_image_url, b.stock_quantity, c.name AS category_name
     FROM cart_items ci
     JOIN books b ON b.book_id = ci.book_id
     JOIN categories c ON c.category_id = b.category_id
     WHERE ci.customer_id = ?
     ORDER BY ci.created_at ASC, ci.cart_item_id ASC`,
    [customerId],
  );

  const items = rows.map((row) => {
    const unitPriceKobo = toKobo(row.price);
    return {
      bookId: row.book_id,
      title: row.title,
      author: row.author,
      category: row.category_name,
      isbn: row.isbn,
      coverImageUrl: row.cover_image_url,
      stockQuantity: row.stock_quantity,
      quantity: row.quantity,
      unitPrice: fromKobo(unitPriceKobo),
      lineTotal: fromKobo(unitPriceKobo * row.quantity),
      currency: row.currency,
    };
  });

  const subtotalKobo = items.reduce(
    (total, item) => total + toKobo(item.lineTotal),
    0,
  );
  const shippingKobo = subtotalKobo === 0 || subtotalKobo >= FREE_SHIPPING_THRESHOLD_KOBO
    ? 0
    : SHIPPING_FEE_KOBO;

  return {
    items,
    totals: {
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      subtotal: fromKobo(subtotalKobo),
      shipping: fromKobo(shippingKobo),
      total: fromKobo(subtotalKobo + shippingKobo),
      currency: "NGN",
      freeShippingThreshold: fromKobo(FREE_SHIPPING_THRESHOLD_KOBO),
    },
  };
}

function respondWithDatabaseError(res, error, operation) {
  console.error(`${operation} failed:`, error.message);
  return res.status(500).json({
    success: false,
    message: "A database error occurred while processing your cart.",
  });
}

function validateBookId(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

router.get("/", authenticateCustomer, async (req, res) => {
  try {
    const cart = await readCart(pool, req.customer.customer_id);
    return res.json({ success: true, cart });
  } catch (error) {
    return respondWithDatabaseError(res, error, "Reading customer cart");
  }
});

router.post("/items", authenticateCustomer, async (req, res) => {
  if (invalidBody(req.body)) {
    return res.status(400).json({ success: false, message: "Request body must be a JSON object." });
  }
  const unsupportedField = Object.keys(req.body).find(
    (field) => field !== "bookId" && field !== "quantity",
  );
  if (unsupportedField) {
    return res.status(400).json({
      success: false,
      message: `Unsupported cart item field: ${unsupportedField}.`,
    });
  }

  const { bookId, quantity = 1 } = req.body;
  if (!positiveInteger(bookId)) {
    return res.status(400).json({ success: false, message: "bookId must be a positive integer." });
  }
  if (!positiveInteger(quantity) || quantity > MAX_ITEM_QUANTITY) {
    return res.status(400).json({
      success: false,
      message: `quantity must be between 1 and ${MAX_ITEM_QUANTITY}.`,
    });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [books] = await connection.execute(
      "SELECT book_id, stock_quantity FROM books WHERE book_id = ? AND is_active = TRUE FOR UPDATE",
      [bookId],
    );
    if (books.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Book not found or unavailable." });
    }

    const [existingItems] = await connection.execute(
      "SELECT quantity FROM cart_items WHERE customer_id = ? AND book_id = ? FOR UPDATE",
      [req.customer.customer_id, bookId],
    );
    const newQuantity = quantity + (existingItems[0]?.quantity || 0);
    if (newQuantity > books[0].stock_quantity || newQuantity > MAX_ITEM_QUANTITY) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "Requested quantity exceeds available stock.",
        available: books[0].stock_quantity,
      });
    }

    if (existingItems.length > 0) {
      await connection.execute(
        "UPDATE cart_items SET quantity = ? WHERE customer_id = ? AND book_id = ?",
        [newQuantity, req.customer.customer_id, bookId],
      );
    } else {
      await connection.execute(
        "INSERT INTO cart_items (customer_id, book_id, quantity) VALUES (?, ?, ?)",
        [req.customer.customer_id, bookId, newQuantity],
      );
    }

    const cart = await readCart(connection, req.customer.customer_id);
    await connection.commit();
    return res.status(200).json({
      success: true,
      message: "Book added to cart.",
      cart,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Cart transaction rollback failed:", rollbackError.message);
      }
    }
    return respondWithDatabaseError(res, error, "Adding book to cart");
  } finally {
    if (connection) connection.release();
  }
});

router.patch("/items/:bookId", authenticateCustomer, async (req, res) => {
  if (!validateBookId(req.params.bookId)) {
    return res.status(400).json({ success: false, message: "bookId must be a positive integer." });
  }
  if (
    invalidBody(req.body)
    || Object.keys(req.body).length !== 1
    || !Object.prototype.hasOwnProperty.call(req.body, "quantity")
  ) {
    return res.status(400).json({
      success: false,
      message: "Request body must contain only quantity.",
    });
  }
  const { quantity } = req.body;
  if (!positiveInteger(quantity) || quantity > MAX_ITEM_QUANTITY) {
    return res.status(400).json({
      success: false,
      message: `quantity must be between 1 and ${MAX_ITEM_QUANTITY}.`,
    });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [books] = await connection.execute(
      "SELECT book_id, stock_quantity FROM books WHERE book_id = ? AND is_active = TRUE FOR UPDATE",
      [req.params.bookId],
    );
    if (books.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Book not found or unavailable." });
    }
    const [items] = await connection.execute(
      "SELECT cart_item_id FROM cart_items WHERE customer_id = ? AND book_id = ? FOR UPDATE",
      [req.customer.customer_id, req.params.bookId],
    );
    if (items.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Book is not in your cart." });
    }
    if (quantity > books[0].stock_quantity) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "Requested quantity exceeds available stock.",
        available: books[0].stock_quantity,
      });
    }

    await connection.execute(
      "UPDATE cart_items SET quantity = ? WHERE cart_item_id = ?",
      [quantity, items[0].cart_item_id],
    );
    const cart = await readCart(connection, req.customer.customer_id);
    await connection.commit();
    return res.json({ success: true, message: "Cart quantity updated.", cart });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Cart transaction rollback failed:", rollbackError.message);
      }
    }
    return respondWithDatabaseError(res, error, "Updating cart quantity");
  } finally {
    if (connection) connection.release();
  }
});

router.delete("/items/:bookId", authenticateCustomer, async (req, res) => {
  if (!validateBookId(req.params.bookId)) {
    return res.status(400).json({ success: false, message: "bookId must be a positive integer." });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [result] = await connection.execute(
      "DELETE FROM cart_items WHERE customer_id = ? AND book_id = ?",
      [req.customer.customer_id, req.params.bookId],
    );
    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Book is not in your cart." });
    }
    const cart = await readCart(connection, req.customer.customer_id);
    await connection.commit();
    return res.json({ success: true, message: "Book removed from cart.", cart });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Cart transaction rollback failed:", rollbackError.message);
      }
    }
    return respondWithDatabaseError(res, error, "Removing book from cart");
  } finally {
    if (connection) connection.release();
  }
});

router.delete("/", authenticateCustomer, async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    await connection.execute(
      "DELETE FROM cart_items WHERE customer_id = ?",
      [req.customer.customer_id],
    );
    const cart = await readCart(connection, req.customer.customer_id);
    await connection.commit();
    return res.json({ success: true, message: "Cart cleared.", cart });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Cart transaction rollback failed:", rollbackError.message);
      }
    }
    return respondWithDatabaseError(res, error, "Clearing customer cart");
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;

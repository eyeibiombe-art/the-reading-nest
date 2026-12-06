const crypto = require("node:crypto");
const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../db");
const { authenticateCustomer, hashCustomerToken } = require("../middleware/customer-auth");

const router = express.Router();
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

function validateProfileChanges(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object." };
  }

  const allowedFields = new Set(["name", "firstName", "lastName", "email", "phone"]);
  const unsupportedField = Object.keys(body).find((field) => !allowedFields.has(field));
  if (unsupportedField) {
    return { error: `Unsupported profile field: ${unsupportedField}.` };
  }
  if (Object.keys(body).length === 0) {
    return { error: "At least one profile field must be provided." };
  }
  if (
    Object.prototype.hasOwnProperty.call(body, "name")
    && (Object.prototype.hasOwnProperty.call(body, "firstName")
      || Object.prototype.hasOwnProperty.call(body, "lastName"))
  ) {
    return { error: "Use name or firstName/lastName, not both." };
  }

  const values = {};
  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);
  if (has("name")) {
    if (typeof body.name !== "string") {
      return { error: "name must be a string." };
    }
    const parts = body.name.trim().replace(/\s+/g, " ").split(" ");
    const firstName = parts[0];
    const lastName = parts.slice(1).join(" ");
    if (
      !firstName
      || !lastName
      || firstName.length > 100
      || lastName.length > 100
    ) {
      return { error: "name must include a first and last name, each no longer than 100 characters." };
    }
    values.first_name = firstName;
    values.last_name = lastName;
  }

  for (const [field, column] of [["firstName", "first_name"], ["lastName", "last_name"]]) {
    if (!has(field)) continue;
    if (typeof body[field] !== "string") {
      return { error: `${field} must be a string.` };
    }
    const value = body[field].trim();
    if (!value || value.length > 100) {
      return { error: `${field} must contain 1 to 100 characters.` };
    }
    values[column] = value;
  }

  if (has("email")) {
    if (typeof body.email !== "string") {
      return { error: "email must be a valid email address." };
    }
    const email = body.email.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { error: "email must be a valid email address." };
    }
    values.email = email;
  }

  if (has("phone")) {
    if (body.phone !== null && typeof body.phone !== "string") {
      return { error: "phone must be a string or null." };
    }
    const phone = typeof body.phone === "string" ? body.phone.trim() : null;
    if (phone && phone.length > 30) {
      return { error: "phone must be no more than 30 characters." };
    }
    values.phone = phone || null;
  }

  return { values };
}

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (
    !normalizedEmail
    || normalizedEmail.length > 254
    || typeof password !== "string"
    || !password
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid email address and password are required.",
    });
  }

  try {
    const [customers] = await pool.execute(
      `SELECT customer_id, first_name, last_name, email, phone, password_hash, created_at
       FROM customers
       WHERE email = ?
       LIMIT 1`,
      [normalizedEmail],
    );

    if (
      customers.length === 0
      || !(await bcrypt.compare(password, customers[0].password_hash))
    ) {
      return res.status(401).json({
        success: false,
        message: "Email or password is incorrect.",
      });
    }

    const customer = customers[0];
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await pool.execute(
      "INSERT INTO customer_sessions (customer_id, token_hash, expires_at) VALUES (?, ?, ?)",
      [customer.customer_id, hashCustomerToken(token), expiresAt],
    );

    return res.json({
      success: true,
      message: "Signed in successfully.",
      tokenType: "Bearer",
      accessToken: token,
      expiresAt: expiresAt.toISOString(),
      customer: {
        id: customer.customer_id,
        name: `${customer.first_name} ${customer.last_name}`,
        email: customer.email,
      },
    });
  } catch (error) {
    console.error("Customer login failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to sign in at this time.",
    });
  }
});

router.get("/profile", authenticateCustomer, async (req, res) => {
  try {
    const [customers] = await pool.execute(
      `SELECT customer_id, first_name, last_name, email, phone, created_at, updated_at
       FROM customers
       WHERE customer_id = ?
       LIMIT 1`,
      [req.customer.customer_id],
    );

    if (customers.length === 0) {
      return res.status(404).json({ success: false, message: "Customer profile not found." });
    }

    const customer = customers[0];
    return res.json({
      success: true,
      profile: {
        id: customer.customer_id,
        firstName: customer.first_name,
        lastName: customer.last_name,
        name: `${customer.first_name} ${customer.last_name}`,
        email: customer.email,
        phone: customer.phone,
        createdAt: customer.created_at,
        updatedAt: customer.updated_at,
      },
    });
  } catch (error) {
    console.error("Customer profile request failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load your profile at this time.",
    });
  }
});

router.patch("/profile", authenticateCustomer, async (req, res) => {
  const { values, error } = validateProfileChanges(req.body);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  try {
    const fields = Object.keys(values);
    const [result] = await pool.execute(
      `UPDATE customers
       SET ${fields.map((field) => `\`${field}\` = ?`).join(", ")}
       WHERE customer_id = ?`,
      [...Object.values(values), req.customer.customer_id],
    );

    if (result.affectedRows === 0) {
      const [customers] = await pool.execute(
        "SELECT customer_id FROM customers WHERE customer_id = ?",
        [req.customer.customer_id],
      );
      if (customers.length === 0) {
        return res.status(404).json({ success: false, message: "Customer profile not found." });
      }
    }

    const [customers] = await pool.execute(
      `SELECT customer_id, first_name, last_name, email, phone, created_at, updated_at
       FROM customers
       WHERE customer_id = ?
       LIMIT 1`,
      [req.customer.customer_id],
    );
    const customer = customers[0];
    return res.json({
      success: true,
      message: "Profile updated successfully.",
      profile: {
        id: customer.customer_id,
        firstName: customer.first_name,
        lastName: customer.last_name,
        name: `${customer.first_name} ${customer.last_name}`,
        email: customer.email,
        phone: customer.phone,
        createdAt: customer.created_at,
        updatedAt: customer.updated_at,
      },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }
    console.error("Customer profile update failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update your profile at this time.",
    });
  }
});

router.post("/change-password", authenticateCustomer, async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ success: false, message: "Request body must be a JSON object." });
  }
  const unsupportedField = Object.keys(body).find(
    (field) => field !== "currentPassword" && field !== "newPassword",
  );
  if (unsupportedField) {
    return res.status(400).json({
      success: false,
      message: `Unsupported password field: ${unsupportedField}.`,
    });
  }

  const { currentPassword, newPassword } = body;
  if (typeof currentPassword !== "string" || !currentPassword) {
    return res.status(400).json({ success: false, message: "currentPassword is required." });
  }
  if (
    typeof newPassword !== "string"
    || newPassword.length < 8
    || Buffer.byteLength(newPassword, "utf8") > 72
  ) {
    return res.status(400).json({
      success: false,
      message: "newPassword must be at least 8 characters and no more than 72 bytes.",
    });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [customers] = await connection.execute(
      "SELECT password_hash FROM customers WHERE customer_id = ? FOR UPDATE",
      [req.customer.customer_id],
    );
    if (customers.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Customer account not found." });
    }

    if (!(await bcrypt.compare(currentPassword, customers[0].password_hash))) {
      await connection.rollback();
      return res.status(401).json({ success: false, message: "Current password is incorrect." });
    }

    if (await bcrypt.compare(newPassword, customers[0].password_hash)) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: "newPassword must be different from the current password.",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await connection.execute(
      "UPDATE customers SET password_hash = ? WHERE customer_id = ?",
      [passwordHash, req.customer.customer_id],
    );
    await connection.execute(
      `UPDATE customer_sessions
       SET revoked_at = CURRENT_TIMESTAMP
       WHERE customer_id = ?
         AND token_hash <> ?
         AND revoked_at IS NULL`,
      [req.customer.customer_id, req.customerTokenHash],
    );
    await connection.commit();

    return res.json({
      success: true,
      message: "Password changed. Other active sessions have been signed out.",
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Customer password transaction rollback failed:", rollbackError.message);
      }
    }
    console.error("Customer password change failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to change your password at this time.",
    });
  } finally {
    if (connection) connection.release();
  }
});

router.get("/dashboard", authenticateCustomer, async (req, res) => {
  const customerId = req.customer.customer_id;

  try {
    const [
      [orderCounts],
      [wishlistCounts],
      [reviewCounts],
      [recentOrders],
      [wishlistBooks],
    ] = await Promise.all([
      pool.execute(
        `SELECT COUNT(*) AS order_count,
           COALESCE(SUM(CASE WHEN order_status IN ('pending', 'processing') THEN 1 ELSE 0 END), 0) AS open_order_count
         FROM orders
         WHERE customer_id = ?`,
        [customerId],
      ),
      pool.execute(
        "SELECT COUNT(*) AS wishlist_count FROM wishlist WHERE customer_id = ?",
        [customerId],
      ),
      pool.execute(
        "SELECT COUNT(*) AS review_count FROM reviews WHERE customer_id = ?",
        [customerId],
      ),
      pool.execute(
        `SELECT o.order_id, o.order_number, o.order_status, o.payment_status,
           o.total_amount, o.currency,
           DATE_FORMAT(o.placed_at, '%Y-%m-%d %H:%i:%s') AS placed_at,
           COALESCE(SUM(oi.quantity), 0) AS item_count
         FROM orders o
         LEFT JOIN order_items oi ON oi.order_id = o.order_id
         WHERE o.customer_id = ?
         GROUP BY o.order_id
         ORDER BY o.placed_at DESC, o.order_id DESC
         LIMIT 5`,
        [customerId],
      ),
      pool.execute(
        `SELECT b.book_id, b.title, b.author, b.price, b.currency, b.isbn,
           b.cover_image_url, c.name AS category_name,
           DATE_FORMAT(w.created_at, '%Y-%m-%d %H:%i:%s') AS saved_at
         FROM wishlist w
         JOIN books b ON b.book_id = w.book_id
         JOIN categories c ON c.category_id = b.category_id
         WHERE w.customer_id = ?
         ORDER BY w.created_at DESC
         LIMIT 5`,
        [customerId],
      ),
    ]);

    return res.json({
      success: true,
      dashboard: {
        customer: {
          id: req.customer.customer_id,
          name: `${req.customer.first_name} ${req.customer.last_name}`,
          email: req.customer.email,
          phone: req.customer.phone,
          memberSince: req.customer.created_at,
        },
        stats: {
          orderCount: Number(orderCounts[0].order_count),
          openOrderCount: Number(orderCounts[0].open_order_count),
          wishlistCount: Number(wishlistCounts[0].wishlist_count),
          reviewCount: Number(reviewCounts[0].review_count),
        },
        recentOrders,
        wishlistBooks,
      },
    });
  } catch (error) {
    console.error("Customer dashboard request failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load your dashboard at this time.",
    });
  }
});

router.get("/notifications", authenticateCustomer, async (req, res) => {
  try {
    const [notifications] = await pool.execute(
      `SELECT activity.type, activity.reference_id, activity.title,
         activity.message, activity.occurred_at
       FROM (
         SELECT 'order' AS type, order_id AS reference_id,
           CONCAT('Order ', order_number) AS title,
           CONCAT('Current status: ', order_status) AS message,
           updated_at AS occurred_at
         FROM orders
         WHERE customer_id = ?
         UNION ALL
         SELECT 'review' AS type, r.review_id AS reference_id,
           CONCAT('Review saved: ', b.title) AS title,
           'Your book review is available on the book page.' AS message,
           r.updated_at AS occurred_at
         FROM reviews r
         JOIN books b ON b.book_id = r.book_id
         WHERE r.customer_id = ?
       ) activity
       ORDER BY activity.occurred_at DESC
       LIMIT 20`,
      [req.customer.customer_id, req.customer.customer_id],
    );
    return res.json({
      success: true,
      notifications: notifications.map((notification) => ({
        ...notification,
        occurred_at: notification.occurred_at,
      })),
    });
  } catch (error) {
    console.error("Customer notifications request failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load account updates at this time.",
    });
  }
});

router.get("/preferences", authenticateCustomer, async (req, res) => {
  try {
    const [preferences] = await pool.execute(
      `SELECT order_updates, bookshop_letters, personalized_picks
       FROM customer_preferences
       WHERE customer_id = ?
       LIMIT 1`,
      [req.customer.customer_id],
    );
    const saved = preferences[0] || {
      order_updates: true,
      bookshop_letters: false,
      personalized_picks: true,
    };
    return res.json({
      success: true,
      preferences: {
        orderUpdates: Boolean(saved.order_updates),
        bookshopLetters: Boolean(saved.bookshop_letters),
        personalizedPicks: Boolean(saved.personalized_picks),
      },
    });
  } catch (error) {
    console.error("Customer preferences request failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load account preferences at this time.",
    });
  }
});

router.put("/preferences", authenticateCustomer, async (req, res) => {
  const body = req.body;
  const requiredFields = ["orderUpdates", "bookshopLetters", "personalizedPicks"];
  if (
    !body
    || typeof body !== "object"
    || Array.isArray(body)
    || Object.keys(body).length !== requiredFields.length
    || Object.keys(body).some((field) => !requiredFields.includes(field))
    || requiredFields.some((field) => typeof body[field] !== "boolean")
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide boolean values for orderUpdates, bookshopLetters, and personalizedPicks.",
    });
  }

  try {
    await pool.execute(
      `INSERT INTO customer_preferences
         (customer_id, order_updates, bookshop_letters, personalized_picks)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         order_updates = VALUES(order_updates),
         bookshop_letters = VALUES(bookshop_letters),
         personalized_picks = VALUES(personalized_picks)`,
      [
        req.customer.customer_id,
        body.orderUpdates,
        body.bookshopLetters,
        body.personalizedPicks,
      ],
    );
    return res.json({
      success: true,
      message: "Account preferences saved.",
      preferences: body,
    });
  } catch (error) {
    console.error("Customer preferences update failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to save account preferences at this time.",
    });
  }
});

router.post("/logout", authenticateCustomer, async (req, res) => {
  try {
    await pool.execute(
      "UPDATE customer_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE token_hash = ?",
      [req.customerTokenHash],
    );
    return res.json({ success: true, message: "Signed out successfully." });
  } catch (error) {
    console.error("Customer logout failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to sign out at this time.",
    });
  }
});

module.exports = router;

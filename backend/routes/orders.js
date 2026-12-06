const crypto = require("node:crypto");
const express = require("express");
const pool = require("../db");
const { authenticateCustomer } = require("../middleware/customer-auth");
const { initializeTransaction, verifyTransaction } = require("../services/paystack");
const { getSettings } = require("./settings");

const router = express.Router();
const MAX_ORDER_ITEM_QUANTITY = 999;
const ORDER_STATUSES = new Set(["pending", "processing", "shipped", "delivered", "cancelled"]);
const ORDER_STATUS_LABELS = {
  pending: "Order placed",
  processing: "Being prepared",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function toKobo(amount) {
  return Math.round(Number(amount) * 100);
}

function fromKobo(amount) {
  return Number((amount / 100).toFixed(2));
}

function validateDeliveryInformation(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object." };
  }

  const allowedFields = new Set([
    "recipientName",
    "phone",
    "addressLine1",
    "addressLine2",
    "city",
    "stateOrRegion",
    "postalCode",
    "country",
  ]);
  const unsupportedField = Object.keys(body).find((field) => !allowedFields.has(field));
  if (unsupportedField) {
    return { error: `Unsupported delivery field: ${unsupportedField}.` };
  }

  const fields = [
    ["recipientName", "shipping_recipient_name", 201, true],
    ["phone", "shipping_phone", 30, true],
    ["addressLine1", "shipping_address_line1", 255, true],
    ["addressLine2", "shipping_address_line2", 255, false],
    ["city", "shipping_city", 100, true],
    ["stateOrRegion", "shipping_state_or_region", 100, false],
    ["postalCode", "shipping_postal_code", 20, false],
    ["country", "shipping_country", 100, true],
  ];
  const values = {};
  for (const [field, column, maxLength, required] of fields) {
    const value = body[field];
    if (value === undefined || value === null) {
      if (required) return { error: `${field} is required.` };
      values[column] = null;
      continue;
    }
    if (typeof value !== "string") {
      return { error: `${field} must be a string.` };
    }
    const normalized = value.trim();
    if (required && !normalized) return { error: `${field} is required.` };
    if (normalized.length > maxLength) {
      return { error: `${field} must be no more than ${maxLength} characters.` };
    }
    values[column] = normalized || null;
  }
  return { values };
}

function isPositiveOrderId(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

function handleDatabaseError(res, error, operation) {
  console.error(`${operation} failed:`, error.message);
  return res.status(500).json({
    success: false,
    message: "A database error occurred while processing your order.",
  });
}

async function findCustomerOrder(executor, customerId, orderId) {
  const [orders] = await executor.execute(
    `SELECT order_id, order_number, order_status, payment_status, payment_method,
       subtotal, shipping_fee, tax_amount, total_amount, currency,
       shipping_recipient_name, shipping_phone, shipping_address_line1,
       shipping_address_line2, shipping_city, shipping_state_or_region,
       shipping_postal_code, shipping_country,
       DATE_FORMAT(placed_at, '%Y-%m-%d %H:%i:%s') AS placed_at,
       DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
     FROM orders
     WHERE order_id = ? AND customer_id = ?
     LIMIT 1`,
    [orderId, customerId],
  );
  if (orders.length === 0) return null;

  const [items] = await executor.execute(
    `SELECT order_item_id, book_id, book_title, author, quantity, unit_price, line_total
     FROM order_items
     WHERE order_id = ?
     ORDER BY order_item_id ASC`,
    [orders[0].order_id],
  );
  return {
    ...orders[0],
    subtotal: Number(orders[0].subtotal),
    shipping_fee: Number(orders[0].shipping_fee),
    tax_amount: Number(orders[0].tax_amount),
    total_amount: Number(orders[0].total_amount),
    item_count: items.reduce((total, item) => total + item.quantity, 0),
    items: items.map((item) => ({
      ...item,
      unit_price: Number(item.unit_price),
      line_total: Number(item.line_total),
    })),
  };
}

router.post("/", authenticateCustomer, async (req, res) => {
  const { values: delivery, error } = validateDeliveryInformation(req.body);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [cartItems] = await connection.execute(
      `SELECT ci.book_id, ci.quantity, b.title, b.author, b.price,
         b.currency, b.stock_quantity, b.is_active
       FROM cart_items ci
       JOIN books b ON b.book_id = ci.book_id
       WHERE ci.customer_id = ?
       ORDER BY ci.book_id
       FOR UPDATE`,
      [req.customer.customer_id],
    );

    if (cartItems.length === 0) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: "Your cart is empty." });
    }

    for (const item of cartItems) {
      if (!item.is_active) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          message: `“${item.title}” is no longer available.`,
        });
      }
      if (!Number.isSafeInteger(item.quantity) || item.quantity > MAX_ORDER_ITEM_QUANTITY) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          message: `The quantity for “${item.title}” is invalid.`,
        });
      }
      if (item.quantity > item.stock_quantity) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          message: `Not enough stock is available for “${item.title}”.`,
          available: item.stock_quantity,
        });
      }
      if (item.currency !== "NGN") {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          message: "Checkout currently supports Naira-priced books only.",
        });
      }
    }

    const subtotalKobo = cartItems.reduce(
      (total, item) => total + toKobo(item.price) * item.quantity,
      0,
    );
    const storeSettings = await getSettings(connection);
    const shippingKobo = subtotalKobo >= toKobo(storeSettings.freeShippingThreshold)
      ? 0
      : toKobo(storeSettings.shippingFee);
    const totalKobo = subtotalKobo + shippingKobo;
    const orderNumber = `RN-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const reference = `RN_${crypto.randomBytes(24).toString("hex")}`;
    const callbackUrl = process.env.PAYSTACK_CALLBACK_URL
      || "http://localhost:3000/api/orders/callback";
    let callback;
    try {
      callback = new URL(callbackUrl);
    } catch (error) {
      throw Object.assign(new Error("PAYSTACK_CALLBACK_URL must be a valid URL."), {
        code: "PAYSTACK_NOT_CONFIGURED",
      });
    }
    if (
      !["http:", "https:"].includes(callback.protocol)
      || (callback.protocol === "http:" && !["localhost", "127.0.0.1"].includes(callback.hostname))
    ) {
      throw Object.assign(new Error("Paystack callbacks must use HTTPS except for localhost testing."), {
        code: "PAYSTACK_NOT_CONFIGURED",
      });
    }
    const paymentSession = await initializeTransaction({
      email: req.customer.email,
      amount: totalKobo,
      currency: "NGN",
      reference,
      callback_url: callback.toString(),
      metadata: {
        order_number: orderNumber,
        customer_id: Number(req.customer.customer_id),
      },
    });
    if (
      paymentSession.reference !== reference
      || typeof paymentSession.authorization_url !== "string"
      || typeof paymentSession.access_code !== "string"
    ) {
      const error = new Error("Paystack did not return a valid checkout session.");
      error.code = "PAYSTACK_INVALID_RESPONSE";
      throw error;
    }

    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
         customer_id, order_number, order_status, payment_status, payment_method, subtotal,
         shipping_fee, tax_amount, total_amount, currency,
         shipping_recipient_name, shipping_phone, shipping_address_line1,
         shipping_address_line2, shipping_city, shipping_state_or_region,
         shipping_postal_code, shipping_country
       ) VALUES (?, ?, 'pending', 'pending', 'paystack', ?, ?, 0, ?, 'NGN', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.customer.customer_id,
        orderNumber,
        fromKobo(subtotalKobo),
        fromKobo(shippingKobo),
        fromKobo(totalKobo),
        delivery.shipping_recipient_name,
        delivery.shipping_phone,
        delivery.shipping_address_line1,
        delivery.shipping_address_line2,
        delivery.shipping_city,
        delivery.shipping_state_or_region,
        delivery.shipping_postal_code,
        delivery.shipping_country,
      ],
    );
    await connection.execute(
      `INSERT INTO payment_transactions
         (order_id, reference, amount_kobo, currency, status, authorization_url)
       VALUES (?, ?, ?, 'NGN', 'initialized', ?)`,
      [orderResult.insertId, reference, totalKobo, paymentSession.authorization_url],
    );

    for (const item of cartItems) {
      const [stockUpdate] = await connection.execute(
        `UPDATE books
         SET stock_quantity = stock_quantity - ?
         WHERE book_id = ? AND stock_quantity >= ? AND is_active = TRUE`,
        [item.quantity, item.book_id, item.quantity],
      );
      if (stockUpdate.affectedRows !== 1) {
        throw new Error(`Stock changed before order placement for book ${item.book_id}.`);
      }

      const unitPriceKobo = toKobo(item.price);
      await connection.execute(
        `INSERT INTO order_items
           (order_id, book_id, book_title, author, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderResult.insertId,
          item.book_id,
          item.title,
          item.author,
          item.quantity,
          fromKobo(unitPriceKobo),
          fromKobo(unitPriceKobo * item.quantity),
        ],
      );
    }

    await connection.execute(
      "DELETE FROM cart_items WHERE customer_id = ?",
      [req.customer.customer_id],
    );
    const order = await findCustomerOrder(
      connection,
      req.customer.customer_id,
      orderResult.insertId,
    );
    await connection.commit();
    return res.status(201).json({
      success: true,
      message: "Order created. Complete payment securely with Paystack test mode.",
      order,
      payment: {
        provider: "paystack",
        reference,
        authorizationUrl: paymentSession.authorization_url,
      },
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Order transaction rollback failed:", rollbackError.message);
      }
    }
    if (error.code && error.code.startsWith("PAYSTACK_")) {
      const status = error.code === "PAYSTACK_NOT_CONFIGURED" ? 503 : 502;
      return res.status(status).json({
        success: false,
        message: error.message,
      });
    }
    return handleDatabaseError(res, error, "Placing customer order");
  } finally {
    if (connection) connection.release();
  }
});

async function verifyAndRecordPaystackPayment(reference, customerId = null) {
  const [payments] = await pool.execute(
    `SELECT p.payment_id, p.order_id, p.amount_kobo, p.currency, p.status,
       o.customer_id, o.order_status, o.payment_status
     FROM payment_transactions p
     JOIN orders o ON o.order_id = p.order_id
     WHERE p.reference = ?
     LIMIT 1`,
    [reference],
  );
  if (payments.length === 0 || (customerId && Number(payments[0].customer_id) !== Number(customerId))) {
    return { notFound: true };
  }
  const payment = payments[0];
  if (payment.status === "paid") {
    return {
      paid: true,
      orderId: Number(payment.order_id),
      alreadyVerified: true,
    };
  }

  const transaction = await verifyTransaction(reference);
  const providerAmount = Number(transaction.amount);
  const amountMatches = Number.isSafeInteger(providerAmount)
    && providerAmount === Number(payment.amount_kobo);
  const detailsMatch = transaction.reference === reference
    && transaction.currency === payment.currency
    && amountMatches;
  const paid = transaction.status === "success" && detailsMatch;
  const status = paid ? "paid" : transaction.status === "success" || transaction.status === "failed"
    ? "failed"
    : "pending";

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [lockedPayments] = await connection.execute(
      `SELECT p.payment_id, p.order_id, p.status, o.order_status
       FROM payment_transactions p
       JOIN orders o ON o.order_id = p.order_id
       WHERE p.reference = ?
       FOR UPDATE`,
      [reference],
    );
    if (lockedPayments.length === 0) {
      await connection.rollback();
      return { notFound: true };
    }
    const lockedPayment = lockedPayments[0];
    if (lockedPayment.status === "paid") {
      await connection.commit();
      return { paid: true, orderId: Number(lockedPayment.order_id), alreadyVerified: true };
    }
    if (paid && lockedPayment.order_status === "cancelled") {
      await connection.rollback();
      return { paid: false, orderId: Number(lockedPayment.order_id), cancelled: true };
    }
    await connection.execute(
      `UPDATE payment_transactions
       SET status = ?, provider_transaction_id = ?, paid_at = ${paid ? "CURRENT_TIMESTAMP" : "NULL"}
       WHERE payment_id = ?`,
      [status, transaction.id ? String(transaction.id) : null, lockedPayment.payment_id],
    );
    if (paid) {
      await connection.execute(
        "UPDATE orders SET payment_status = 'paid', payment_method = 'paystack' WHERE order_id = ?",
        [lockedPayment.order_id],
      );
    }
    await connection.commit();
    return { paid, orderId: Number(lockedPayment.order_id), cancelled: false };
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Paystack verification rollback failed:", rollbackError.message);
      }
    }
    throw error;
  } finally {
    if (connection) connection.release();
  }
}

router.post("/verify/:reference", authenticateCustomer, async (req, res) => {
  const { reference } = req.params;
  if (typeof reference !== "string" || !/^RN_[a-f\d]{48}$/i.test(reference)) {
    return res.status(400).json({ success: false, message: "A valid payment reference is required." });
  }
  try {
    const result = await verifyAndRecordPaystackPayment(reference, req.customer.customer_id);
    if (result.notFound) {
      return res.status(404).json({ success: false, message: "Payment reference not found." });
    }
    if (!result.paid) {
      return res.status(409).json({
        success: false,
        message: result.cancelled
          ? "This order was cancelled and its payment could not be accepted."
          : "Payment has not been confirmed by Paystack.",
      });
    }
    return res.json({
      success: true,
      message: "Payment verified successfully.",
      orderId: result.orderId,
    });
  } catch (error) {
    if (error.code && error.code.startsWith("PAYSTACK_")) {
      return res.status(502).json({ success: false, message: error.message });
    }
    console.error("Verifying customer payment failed:", error.message);
    return res.status(500).json({ success: false, message: "Unable to verify payment at this time." });
  }
});

router.post("/:orderId/payment", authenticateCustomer, async (req, res) => {
  if (!isPositiveOrderId(req.params.orderId)) {
    return res.status(400).json({ success: false, message: "orderId must be a positive integer." });
  }
  try {
    const [orders] = await pool.execute(
      `SELECT order_id, order_status, payment_status, total_amount, currency
       FROM orders
       WHERE order_id = ? AND customer_id = ?
       LIMIT 1`,
      [req.params.orderId, req.customer.customer_id],
    );
    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    const order = orders[0];
    if (order.order_status !== "pending" || order.payment_status === "paid") {
      return res.status(409).json({
        success: false,
        message: "Only unpaid pending orders can be paid.",
      });
    }
    if (order.currency !== "NGN") {
      return res.status(409).json({ success: false, message: "Only Naira orders can be paid with Paystack." });
    }

    const [payments] = await pool.execute(
      `SELECT reference, authorization_url, status
       FROM payment_transactions
       WHERE order_id = ?
       ORDER BY created_at DESC, payment_id DESC
       LIMIT 1`,
      [order.order_id],
    );
    const latestPayment = payments[0];
    if (
      latestPayment
      && ["initialized", "pending"].includes(latestPayment.status)
      && typeof latestPayment.authorization_url === "string"
    ) {
      return res.json({
        success: true,
        payment: {
          reference: latestPayment.reference,
          authorizationUrl: latestPayment.authorization_url,
        },
      });
    }

    const reference = `RN_${crypto.randomBytes(24).toString("hex")}`;
    const callbackUrl = process.env.PAYSTACK_CALLBACK_URL
      || "http://localhost:3000/api/orders/callback";
    let callback;
    try {
      callback = new URL(callbackUrl);
    } catch (error) {
      throw Object.assign(new Error("PAYSTACK_CALLBACK_URL must be a valid URL."), {
        code: "PAYSTACK_NOT_CONFIGURED",
      });
    }
    if (
      !["http:", "https:"].includes(callback.protocol)
      || (callback.protocol === "http:" && !["localhost", "127.0.0.1"].includes(callback.hostname))
    ) {
      throw Object.assign(new Error("Paystack callbacks must use HTTPS except for localhost testing."), {
        code: "PAYSTACK_NOT_CONFIGURED",
      });
    }
    const paymentSession = await initializeTransaction({
      email: req.customer.email,
      amount: toKobo(order.total_amount),
      currency: order.currency,
      reference,
      callback_url: callback.toString(),
      metadata: {
        order_id: Number(order.order_id),
        customer_id: Number(req.customer.customer_id),
      },
    });
    if (
      paymentSession.reference !== reference
      || typeof paymentSession.authorization_url !== "string"
      || typeof paymentSession.access_code !== "string"
    ) {
      const error = new Error("Paystack did not return a valid checkout session.");
      error.code = "PAYSTACK_INVALID_RESPONSE";
      throw error;
    }
    await pool.execute(
      `INSERT INTO payment_transactions
         (order_id, reference, amount_kobo, currency, status, authorization_url)
       VALUES (?, ?, ?, ?, 'initialized', ?)`,
      [
        order.order_id,
        reference,
        toKobo(order.total_amount),
        order.currency,
        paymentSession.authorization_url,
      ],
    );
    return res.json({
      success: true,
      payment: {
        reference,
        authorizationUrl: paymentSession.authorization_url,
      },
    });
  } catch (error) {
    if (error.code && error.code.startsWith("PAYSTACK_")) {
      const status = error.code === "PAYSTACK_NOT_CONFIGURED" ? 503 : 502;
      return res.status(status).json({ success: false, message: error.message });
    }
    console.error("Retrying customer payment failed:", error.message);
    return res.status(500).json({ success: false, message: "Unable to restart payment at this time." });
  }
});

router.get("/callback", async (req, res) => {
  const reference = typeof req.query.reference === "string" ? req.query.reference : "";
  if (!/^RN_[a-f\d]{48}$/i.test(reference)) {
    return res.status(400).send("Invalid payment reference.");
  }
  try {
    const result = await verifyAndRecordPaystackPayment(reference);
    if (result.notFound) return res.status(404).send("Payment reference not found.");
    const outcome = result.paid ? "success" : "failed";
    return res.redirect(
      303,
      `http://localhost:3000/#payment-result/${outcome}/${result.orderId}`,
    );
  } catch (error) {
    console.error("Paystack callback verification failed:", error.message);
    return res.status(502).send("We could not verify your payment. Please return to the shop and try again.");
  }
});

router.get("/", authenticateCustomer, async (req, res) => {
  try {
    const [orders] = await pool.execute(
      `SELECT o.order_id, o.order_number, o.order_status, o.payment_status,
         o.subtotal, o.shipping_fee, o.tax_amount, o.total_amount, o.currency,
         DATE_FORMAT(o.placed_at, '%Y-%m-%d %H:%i:%s') AS placed_at,
         COALESCE(SUM(oi.quantity), 0) AS item_count
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.order_id
       WHERE o.customer_id = ?
       GROUP BY o.order_id
       ORDER BY o.placed_at DESC, o.order_id DESC`,
      [req.customer.customer_id],
    );
    return res.json({
      success: true,
      orders: orders.map((order) => ({
        ...order,
        subtotal: Number(order.subtotal),
        shipping_fee: Number(order.shipping_fee),
        tax_amount: Number(order.tax_amount),
        total_amount: Number(order.total_amount),
        item_count: Number(order.item_count),
      })),
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Listing customer orders");
  }
});

router.get("/history", authenticateCustomer, async (req, res) => {
  const pageText = req.query.page === undefined ? "1" : req.query.page;
  const perPageText = req.query.perPage === undefined ? "10" : req.query.perPage;
  const status = req.query.status === undefined ? "" : req.query.status;
  if (
    typeof pageText !== "string"
    || !/^[1-9]\d*$/.test(pageText)
    || Number(pageText) > 1000000
    || typeof perPageText !== "string"
    || !/^[1-9]\d*$/.test(perPageText)
    || Number(perPageText) > 100
  ) {
    return res.status(400).json({
      success: false,
      message: "page must be positive and perPage must be between 1 and 100.",
    });
  }
  if (typeof status !== "string" || (status && !ORDER_STATUSES.has(status))) {
    return res.status(400).json({
      success: false,
      message: `status must be one of: ${Array.from(ORDER_STATUSES).join(", ")}.`,
    });
  }

  const page = Number(pageText);
  const perPage = Number(perPageText);
  const offset = (page - 1) * perPage;
  const statusClause = status ? "AND order_status = ?" : "";
  const parameters = status
    ? [req.customer.customer_id, status]
    : [req.customer.customer_id];

  try {
    const [[countRows], [orders]] = await Promise.all([
      pool.execute(
        `SELECT COUNT(*) AS total
         FROM orders
         WHERE customer_id = ? ${statusClause}`,
        parameters,
      ),
      pool.execute(
        `SELECT o.order_id, o.order_number, o.order_status, o.payment_status,
           o.subtotal, o.shipping_fee, o.tax_amount, o.total_amount, o.currency,
           DATE_FORMAT(o.placed_at, '%Y-%m-%d %H:%i:%s') AS placed_at,
           COALESCE(SUM(oi.quantity), 0) AS item_count
         FROM orders o
         LEFT JOIN order_items oi ON oi.order_id = o.order_id
         WHERE o.customer_id = ? ${status ? "AND o.order_status = ?" : ""}
         GROUP BY o.order_id
         ORDER BY o.placed_at DESC, o.order_id DESC
         LIMIT ? OFFSET ?`,
        [...parameters, perPage, offset],
      ),
    ]);
    const total = Number(countRows[0].total);
    return res.json({
      success: true,
      history: {
        orders: orders.map((order) => ({
          ...order,
          subtotal: Number(order.subtotal),
          shipping_fee: Number(order.shipping_fee),
          tax_amount: Number(order.tax_amount),
          total_amount: Number(order.total_amount),
          item_count: Number(order.item_count),
        })),
        pagination: {
          page,
          perPage,
          total,
          totalPages: Math.ceil(total / perPage),
        },
      },
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Reading customer order history");
  }
});

router.get("/:orderId/tracking", authenticateCustomer, async (req, res) => {
  if (!isPositiveOrderId(req.params.orderId)) {
    return res.status(400).json({ success: false, message: "orderId must be a positive integer." });
  }

  try {
    const order = await findCustomerOrder(
      pool,
      req.customer.customer_id,
      req.params.orderId,
    );
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    const timeline = [{
      status: "pending",
      label: ORDER_STATUS_LABELS.pending,
      occurredAt: order.placed_at,
      complete: true,
    }];
    if (order.order_status !== "pending") {
      timeline.push({
        status: order.order_status,
        label: ORDER_STATUS_LABELS[order.order_status] || order.order_status,
        occurredAt: order.updated_at,
        complete: true,
      });
    }

    return res.json({
      success: true,
      tracking: {
        orderId: order.order_id,
        orderNumber: order.order_number,
        status: order.order_status,
        statusLabel: ORDER_STATUS_LABELS[order.order_status] || order.order_status,
        placedAt: order.placed_at,
        lastUpdatedAt: order.updated_at,
        trackingNumber: null,
        carrier: null,
        liveCourierTrackingAvailable: false,
        delivery: {
          recipientName: order.shipping_recipient_name,
          phone: order.shipping_phone,
          addressLine1: order.shipping_address_line1,
          addressLine2: order.shipping_address_line2,
          city: order.shipping_city,
          stateOrRegion: order.shipping_state_or_region,
          postalCode: order.shipping_postal_code,
          country: order.shipping_country,
        },
        timeline,
      },
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Reading customer order tracking");
  }
});

router.get("/:orderId", authenticateCustomer, async (req, res) => {
  if (!isPositiveOrderId(req.params.orderId)) {
    return res.status(400).json({ success: false, message: "orderId must be a positive integer." });
  }

  try {
    const order = await findCustomerOrder(
      pool,
      req.customer.customer_id,
      req.params.orderId,
    );
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    return res.json({ success: true, order });
  } catch (error) {
    return handleDatabaseError(res, error, "Reading customer order");
  }
});

router.patch("/:orderId/status", authenticateCustomer, async (req, res) => {
  if (!isPositiveOrderId(req.params.orderId)) {
    return res.status(400).json({ success: false, message: "orderId must be a positive integer." });
  }
  if (
    !req.body
    || typeof req.body !== "object"
    || Array.isArray(req.body)
    || Object.keys(req.body).length !== 1
    || req.body.status !== "cancelled"
  ) {
    return res.status(400).json({
      success: false,
      message: "Customers may only change their order status to cancelled.",
    });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [orders] = await connection.execute(
      `SELECT order_id, order_status, payment_status
       FROM orders
       WHERE order_id = ? AND customer_id = ?
       FOR UPDATE`,
      [req.params.orderId, req.customer.customer_id],
    );
    if (orders.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    if (orders[0].order_status !== "pending" || orders[0].payment_status !== "pending") {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "Only unpaid pending orders can be cancelled.",
      });
    }

    const [items] = await connection.execute(
      `SELECT book_id, quantity
       FROM order_items
       WHERE order_id = ?
       FOR UPDATE`,
      [orders[0].order_id],
    );
    for (const item of items) {
      await connection.execute(
        "UPDATE books SET stock_quantity = stock_quantity + ? WHERE book_id = ?",
        [item.quantity, item.book_id],
      );
    }
    await connection.execute(
      "UPDATE orders SET order_status = 'cancelled' WHERE order_id = ?",
      [orders[0].order_id],
    );

    const order = await findCustomerOrder(
      connection,
      req.customer.customer_id,
      orders[0].order_id,
    );
    await connection.commit();
    return res.json({
      success: true,
      message: "Order cancelled successfully.",
      order,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Order cancellation rollback failed:", rollbackError.message);
      }
    }
    return handleDatabaseError(res, error, "Cancelling customer order");
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;

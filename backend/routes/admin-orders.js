const express = require("express");
const pool = require("../db");
const { authenticateAdmin } = require("../middleware/admin-auth");

const router = express.Router();
const ORDER_STATUSES = new Set(["pending", "processing", "shipped", "delivered", "cancelled"]);
const NEXT_ORDER_STATUS = {
  pending: "processing",
  processing: "shipped",
  shipped: "delivered",
};

function isPositiveOrderId(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

function validPage(value, fallback, maximum) {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value) || Number(value) > maximum) {
    return null;
  }
  return Number(value);
}

async function findAdminOrder(executor, orderId) {
  const [orders] = await executor.execute(
    `SELECT o.order_id, o.order_number, o.order_status, o.payment_status,
       o.payment_method, o.subtotal, o.shipping_fee, o.tax_amount,
       o.total_amount, o.currency,
       o.shipping_recipient_name, o.shipping_phone, o.shipping_address_line1,
       o.shipping_address_line2, o.shipping_city, o.shipping_state_or_region,
       o.shipping_postal_code, o.shipping_country,
       DATE_FORMAT(o.placed_at, '%Y-%m-%d %H:%i:%s') AS placed_at,
       DATE_FORMAT(o.updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at,
       c.customer_id, CONCAT_WS(' ', c.first_name, c.last_name) AS customer_name,
       c.email AS customer_email
     FROM orders o
     JOIN customers c ON c.customer_id = o.customer_id
     WHERE o.order_id = ?
     LIMIT 1`,
    [orderId],
  );
  if (orders.length === 0) return null;

  const [items] = await executor.execute(
    `SELECT order_item_id, book_id, book_title, author, quantity, unit_price, line_total
     FROM order_items
     WHERE order_id = ?
     ORDER BY order_item_id ASC`,
    [orderId],
  );
  const order = orders[0];
  return {
    orderId: Number(order.order_id),
    orderNumber: order.order_number,
    status: order.order_status,
    paymentStatus: order.payment_status,
    paymentMethod: order.payment_method,
    subtotal: Number(order.subtotal),
    shippingFee: Number(order.shipping_fee),
    taxAmount: Number(order.tax_amount),
    totalAmount: Number(order.total_amount),
    currency: order.currency,
    placedAt: order.placed_at,
    updatedAt: order.updated_at,
    customer: {
      customerId: Number(order.customer_id),
      name: order.customer_name,
      email: order.customer_email,
    },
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
    items: items.map((item) => ({
      orderItemId: Number(item.order_item_id),
      bookId: Number(item.book_id),
      title: item.book_title,
      author: item.author,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unit_price),
      lineTotal: Number(item.line_total),
    })),
  };
}

router.get("/", authenticateAdmin, async (req, res) => {
  const page = validPage(req.query.page, 1, 1000000);
  const perPage = validPage(req.query.perPage, 20, 100);
  const status = req.query.status === undefined ? "" : req.query.status;
  const search = req.query.q === undefined ? "" : req.query.q;
  if (page === null || perPage === null) {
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
  if (typeof search !== "string" || search.trim().length > 100) {
    return res.status(400).json({
      success: false,
      message: "q must be a search term no longer than 100 characters.",
    });
  }

  const conditions = [];
  const parameters = [];
  if (status) {
    conditions.push("o.order_status = ?");
    parameters.push(status);
  }
  if (search.trim()) {
    const pattern = `%${search.trim()}%`;
    conditions.push("(o.order_number LIKE ? OR CONCAT_WS(' ', c.first_name, c.last_name) LIKE ? OR c.email LIKE ?)");
    parameters.push(pattern, pattern, pattern);
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const offset = (page - 1) * perPage;

  try {
    const [[countRows], [orders]] = await Promise.all([
      pool.execute(
        `SELECT COUNT(*) AS total
         FROM orders o
         JOIN customers c ON c.customer_id = o.customer_id
         ${whereClause}`,
        parameters,
      ),
      pool.execute(
        `SELECT o.order_id, o.order_number, o.order_status, o.payment_status,
           o.total_amount, o.currency,
           DATE_FORMAT(o.placed_at, '%Y-%m-%d %H:%i:%s') AS placed_at,
           CONCAT_WS(' ', c.first_name, c.last_name) AS customer_name,
           c.email AS customer_email,
           COALESCE(item_totals.item_count, 0) AS item_count
         FROM orders o
         JOIN customers c ON c.customer_id = o.customer_id
         LEFT JOIN (
           SELECT order_id, SUM(quantity) AS item_count
           FROM order_items
           GROUP BY order_id
         ) item_totals ON item_totals.order_id = o.order_id
         ${whereClause}
         ORDER BY o.placed_at DESC, o.order_id DESC
         LIMIT ? OFFSET ?`,
        [...parameters, perPage, offset],
      ),
    ]);

    return res.set("Cache-Control", "no-store").json({
      success: true,
      orders: orders.map((order) => ({
        orderId: Number(order.order_id),
        orderNumber: order.order_number,
        status: order.order_status,
        paymentStatus: order.payment_status,
        totalAmount: Number(order.total_amount),
        currency: order.currency,
        placedAt: order.placed_at,
        customerName: order.customer_name,
        customerEmail: order.customer_email,
        itemCount: Number(order.item_count),
      })),
      pagination: {
        page,
        perPage,
        total: Number(countRows[0].total),
        totalPages: Math.ceil(Number(countRows[0].total) / perPage),
      },
    });
  } catch (error) {
    console.error("Loading administrator orders failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load orders at this time.",
    });
  }
});

router.get("/:orderId", authenticateAdmin, async (req, res) => {
  if (!isPositiveOrderId(req.params.orderId)) {
    return res.status(400).json({ success: false, message: "orderId must be a positive integer." });
  }
  try {
    const order = await findAdminOrder(pool, req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    return res.set("Cache-Control", "no-store").json({ success: true, order });
  } catch (error) {
    console.error("Loading administrator order details failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load order details at this time.",
    });
  }
});

router.patch("/:orderId/status", authenticateAdmin, async (req, res) => {
  if (!isPositiveOrderId(req.params.orderId)) {
    return res.status(400).json({ success: false, message: "orderId must be a positive integer." });
  }
  if (
    !req.body
    || typeof req.body !== "object"
    || Array.isArray(req.body)
    || Object.keys(req.body).length !== 1
    || typeof req.body.status !== "string"
    || !ORDER_STATUSES.has(req.body.status)
  ) {
    return res.status(400).json({
      success: false,
      message: "Request body must contain only a valid status.",
    });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [orders] = await connection.execute(
      "SELECT order_id, order_status, payment_status FROM orders WHERE order_id = ? FOR UPDATE",
      [req.params.orderId],
    );
    if (orders.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    const currentStatus = orders[0].order_status;
    if (currentStatus === "pending" && orders[0].payment_status !== "paid") {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "This order cannot be processed until its payment is confirmed.",
      });
    }
    const nextStatus = NEXT_ORDER_STATUS[currentStatus];
    if (!nextStatus || req.body.status !== nextStatus) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: nextStatus
          ? `This order can only move from ${currentStatus} to ${nextStatus}.`
          : `Orders in ${currentStatus} status cannot be advanced.`,
      });
    }

    await connection.execute(
      "UPDATE orders SET order_status = ? WHERE order_id = ?",
      [nextStatus, req.params.orderId],
    );
    const order = await findAdminOrder(connection, req.params.orderId);
    await connection.commit();
    return res.json({
      success: true,
      message: `Order moved to ${nextStatus}.`,
      order,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Administrator order update rollback failed:", rollbackError.message);
      }
    }
    console.error("Updating administrator order status failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update order status at this time.",
    });
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;

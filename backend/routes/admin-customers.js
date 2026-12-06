const express = require("express");
const pool = require("../db");
const { authenticateAdmin } = require("../middleware/admin-auth");

const router = express.Router();

function isPositiveCustomerId(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

function validPage(value, fallback, maximum) {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value) || Number(value) > maximum) {
    return null;
  }
  return Number(value);
}

function serializeCustomer(customer) {
  return {
    customerId: Number(customer.customer_id),
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    joinedAt: customer.joined_at,
    orderCount: Number(customer.order_count),
    paidTotal: Number(customer.paid_total),
    lastOrderAt: customer.last_order_at,
  };
}

router.get("/", authenticateAdmin, async (req, res) => {
  const page = validPage(req.query.page, 1, 1000000);
  const perPage = validPage(req.query.perPage, 20, 100);
  const search = req.query.q === undefined ? "" : req.query.q;
  if (page === null || perPage === null) {
    return res.status(400).json({
      success: false,
      message: "page must be positive and perPage must be between 1 and 100.",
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
  if (search.trim()) {
    const pattern = `%${search.trim()}%`;
    conditions.push(`(
      CONCAT_WS(' ', c.first_name, c.last_name) LIKE ?
      OR c.email LIKE ?
      OR c.phone LIKE ?
    )`);
    parameters.push(pattern, pattern, pattern);
  }
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const offset = (page - 1) * perPage;

  try {
    const [[countRows], [customers]] = await Promise.all([
      pool.execute(
        `SELECT COUNT(*) AS total
         FROM customers c
         ${whereClause}`,
        parameters,
      ),
      pool.execute(
        `SELECT c.customer_id,
           CONCAT_WS(' ', c.first_name, c.last_name) AS name,
           c.email, c.phone,
           DATE_FORMAT(c.created_at, '%Y-%m-%d %H:%i:%s') AS joined_at,
           COALESCE(order_summary.order_count, 0) AS order_count,
           COALESCE(order_summary.paid_total, 0) AS paid_total,
           DATE_FORMAT(order_summary.last_order_at, '%Y-%m-%d %H:%i:%s') AS last_order_at
         FROM customers c
         LEFT JOIN (
           SELECT customer_id,
             COUNT(*) AS order_count,
             SUM(CASE
               WHEN payment_status = 'paid' AND order_status <> 'cancelled'
               THEN total_amount ELSE 0 END) AS paid_total,
             MAX(placed_at) AS last_order_at
           FROM orders
           GROUP BY customer_id
         ) order_summary ON order_summary.customer_id = c.customer_id
         ${whereClause}
         ORDER BY c.created_at DESC, c.customer_id DESC
         LIMIT ? OFFSET ?`,
        [...parameters, perPage, offset],
      ),
    ]);

    return res.set("Cache-Control", "no-store").json({
      success: true,
      customers: customers.map(serializeCustomer),
      pagination: {
        page,
        perPage,
        total: Number(countRows[0].total),
        totalPages: Math.ceil(Number(countRows[0].total) / perPage),
      },
    });
  } catch (error) {
    console.error("Loading administrator customers failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load customers at this time.",
    });
  }
});

router.get("/:customerId", authenticateAdmin, async (req, res) => {
  if (!isPositiveCustomerId(req.params.customerId)) {
    return res.status(400).json({ success: false, message: "customerId must be a positive integer." });
  }

  const customerId = req.params.customerId;
  try {
    const [customers] = await pool.execute(
      `SELECT customer_id,
         CONCAT_WS(' ', first_name, last_name) AS name,
         first_name, last_name, email, phone,
         DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS joined_at,
         DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
       FROM customers
       WHERE customer_id = ?
       LIMIT 1`,
      [customerId],
    );
    if (customers.length === 0) {
      return res.status(404).json({ success: false, message: "Customer not found." });
    }

    const [[summaryRows], [addresses], [orders], [reviewRows]] = await Promise.all([
      pool.execute(
        `SELECT COUNT(*) AS order_count,
           COALESCE(SUM(CASE
             WHEN payment_status = 'paid' AND order_status <> 'cancelled'
             THEN total_amount ELSE 0 END), 0) AS paid_total,
           DATE_FORMAT(MAX(placed_at), '%Y-%m-%d %H:%i:%s') AS last_order_at
         FROM orders
         WHERE customer_id = ?`,
        [customerId],
      ),
      pool.execute(
        `SELECT address_id, label, recipient_name, phone, address_line1,
           address_line2, city, state_or_region, postal_code, country,
           is_default_shipping, is_default_billing
         FROM addresses
         WHERE customer_id = ?
         ORDER BY is_default_shipping DESC, address_id DESC`,
        [customerId],
      ),
      pool.execute(
        `SELECT order_number, order_status, payment_status, total_amount, currency,
           DATE_FORMAT(placed_at, '%Y-%m-%d %H:%i:%s') AS placed_at
         FROM orders
         WHERE customer_id = ?
         ORDER BY placed_at DESC, order_id DESC
         LIMIT 10`,
        [customerId],
      ),
      pool.execute(
        "SELECT COUNT(*) AS review_count FROM reviews WHERE customer_id = ?",
        [customerId],
      ),
    ]);
    const customer = customers[0];
    const summary = summaryRows[0];

    return res.set("Cache-Control", "no-store").json({
      success: true,
      customer: {
        customerId: Number(customer.customer_id),
        firstName: customer.first_name,
        lastName: customer.last_name,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        joinedAt: customer.joined_at,
        updatedAt: customer.updated_at,
        orderCount: Number(summary.order_count),
        paidTotal: Number(summary.paid_total),
        lastOrderAt: summary.last_order_at,
        reviewCount: Number(reviewRows[0].review_count),
        addresses: addresses.map((address) => ({
          addressId: Number(address.address_id),
          label: address.label,
          recipientName: address.recipient_name,
          phone: address.phone,
          addressLine1: address.address_line1,
          addressLine2: address.address_line2,
          city: address.city,
          stateOrRegion: address.state_or_region,
          postalCode: address.postal_code,
          country: address.country,
          isDefaultShipping: Boolean(address.is_default_shipping),
          isDefaultBilling: Boolean(address.is_default_billing),
        })),
        recentOrders: orders.map((order) => ({
          orderNumber: order.order_number,
          status: order.order_status,
          paymentStatus: order.payment_status,
          totalAmount: Number(order.total_amount),
          currency: order.currency,
          placedAt: order.placed_at,
        })),
      },
    });
  } catch (error) {
    console.error("Loading administrator customer details failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load customer details at this time.",
    });
  }
});

module.exports = router;

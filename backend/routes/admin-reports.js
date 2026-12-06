const express = require("express");
const pool = require("../db");
const { authenticateAdmin } = require("../middleware/admin-auth");

const router = express.Router();

router.get("/", authenticateAdmin, async (req, res) => {
  const type = req.query.type;
  if (!["sales", "inventory", "customers"].includes(type)) {
    return res.status(400).json({
      success: false,
      message: "type must be sales, inventory, or customers.",
    });
  }

  try {
    let rows;
    let columns;
    if (type === "sales") {
      columns = ["Date", "Paid sales (NGN)", "Pending sales (NGN)", "Orders"];
      [rows] = await pool.execute(
        `SELECT DATE_FORMAT(DATE(placed_at), '%Y-%m-%d') AS report_date,
           SUM(CASE WHEN payment_status = 'paid' AND order_status <> 'cancelled'
             THEN total_amount ELSE 0 END) AS paid_sales,
           SUM(CASE WHEN payment_status = 'pending' AND order_status <> 'cancelled'
             THEN total_amount ELSE 0 END) AS pending_sales,
           COUNT(*) AS order_count
         FROM orders
         WHERE placed_at >= CURRENT_DATE - INTERVAL 29 DAY
         GROUP BY DATE(placed_at)
         ORDER BY DATE(placed_at) DESC`,
      );
      rows = rows.map((row) => [
        row.report_date,
        Number(row.paid_sales),
        Number(row.pending_sales),
        Number(row.order_count),
      ]);
    } else if (type === "inventory") {
      columns = ["SKU", "Title", "Author", "Stock quantity", "Active"];
      [rows] = await pool.execute(
        `SELECT sku, title, author, stock_quantity, is_active
         FROM books
         ORDER BY stock_quantity ASC, title ASC`,
      );
      rows = rows.map((row) => [
        row.sku,
        row.title,
        row.author,
        Number(row.stock_quantity),
        Boolean(Number(row.is_active)) ? "Yes" : "No",
      ]);
    } else {
      columns = ["Customer", "Email", "Joined", "Orders", "Paid spend (NGN)"];
      [rows] = await pool.execute(
        `SELECT CONCAT_WS(' ', c.first_name, c.last_name) AS customer_name,
           c.email, DATE_FORMAT(c.created_at, '%Y-%m-%d') AS joined_date,
           COUNT(o.order_id) AS order_count,
           COALESCE(SUM(CASE
             WHEN o.payment_status = 'paid' AND o.order_status <> 'cancelled'
             THEN o.total_amount ELSE 0 END), 0) AS paid_spend
         FROM customers c
         LEFT JOIN orders o ON o.customer_id = c.customer_id
         GROUP BY c.customer_id
         ORDER BY c.created_at DESC, c.customer_id DESC`,
      );
      rows = rows.map((row) => [
        row.customer_name,
        row.email,
        row.joined_date,
        Number(row.order_count),
        Number(row.paid_spend),
      ]);
    }
    return res.set("Cache-Control", "no-store").json({
      success: true,
      report: { type, columns, rows, generatedAt: new Date().toISOString() },
    });
  } catch (error) {
    console.error(`Loading ${type} report failed:`, error.message);
    return res.status(500).json({ success: false, message: "Unable to generate this report." });
  }
});

module.exports = router;

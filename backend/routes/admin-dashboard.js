const express = require("express");
const pool = require("../db");
const { authenticateAdmin } = require("../middleware/admin-auth");

const router = express.Router();

router.get("/", authenticateAdmin, async (req, res) => {
  try {
    const [metricsResult, salesResult, recentOrdersResult] = await Promise.all([
      pool.execute(
        `SELECT
           (SELECT COUNT(*) FROM customers) AS total_customers,
           (SELECT COUNT(*) FROM books) AS total_books,
           (SELECT COUNT(*) FROM orders) AS total_orders,
           (SELECT COALESCE(SUM(total_amount), 0)
            FROM orders
            WHERE payment_status = 'paid' AND order_status <> 'cancelled') AS total_sales,
           (SELECT COALESCE(SUM(total_amount), 0)
            FROM orders
            WHERE payment_status = 'pending' AND order_status <> 'cancelled') AS pending_sales`,
      ),
      pool.execute(
        `SELECT
           DATE_FORMAT(placed_at, '%Y-%m-%d') AS sales_date,
           COALESCE(SUM(CASE
             WHEN payment_status = 'paid' AND order_status <> 'cancelled'
             THEN total_amount ELSE 0 END), 0) AS paid_sales,
           COALESCE(SUM(CASE
             WHEN payment_status = 'pending' AND order_status <> 'cancelled'
             THEN total_amount ELSE 0 END), 0) AS pending_sales
         FROM orders
         WHERE placed_at >= CURRENT_DATE - INTERVAL 6 DAY
           AND placed_at < CURRENT_DATE + INTERVAL 1 DAY
         GROUP BY DATE(placed_at)
         ORDER BY DATE(placed_at)`,
      ),
      pool.execute(
        `SELECT
           o.order_number,
           CONCAT_WS(' ', c.first_name, c.last_name) AS customer_name,
           DATE_FORMAT(o.placed_at, '%Y-%m-%d') AS placed_date,
           o.total_amount,
           o.order_status
         FROM orders o
         JOIN customers c ON c.customer_id = o.customer_id
         ORDER BY o.placed_at DESC
         LIMIT 5`,
      ),
    ]);

    const metrics = metricsResult[0][0];
    return res
      .set("Cache-Control", "no-store")
      .json({
        success: true,
        dashboard: {
          metrics: {
            totalCustomers: Number(metrics.total_customers),
            totalBooks: Number(metrics.total_books),
            totalOrders: Number(metrics.total_orders),
            totalSales: Number(metrics.total_sales),
            pendingSales: Number(metrics.pending_sales),
          },
          salesByDay: salesResult[0].map((row) => ({
            date: row.sales_date,
            paidSales: Number(row.paid_sales),
            pendingSales: Number(row.pending_sales),
          })),
          recentOrders: recentOrdersResult[0].map((order) => ({
            orderNumber: order.order_number,
            customerName: order.customer_name,
            placedDate: order.placed_date,
            totalAmount: Number(order.total_amount),
            status: order.order_status,
          })),
        },
      });
  } catch (error) {
    console.error("Loading administrator dashboard failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard data at this time.",
    });
  }
});

module.exports = router;

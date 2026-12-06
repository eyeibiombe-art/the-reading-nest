const express = require("express");
const bcrypt = require("bcryptjs");
const path = require("node:path");
const pool = require("./db");
const booksRouter = require("./routes/books");
const categoriesRouter = require("./routes/categories");
const customersRouter = require("./routes/customers");
const cartRouter = require("./routes/cart");
const wishlistRouter = require("./routes/wishlist");
const ordersRouter = require("./routes/orders");
const reviewsRouter = require("./routes/reviews");
const addressesRouter = require("./routes/addresses");
const adminAuthRouter = require("./routes/admin-auth");
const adminDashboardRouter = require("./routes/admin-dashboard");
const adminOrdersRouter = require("./routes/admin-orders");
const adminCustomersRouter = require("./routes/admin-customers");
const adminReviewsRouter = require("./routes/admin-reviews");
const adminReportsRouter = require("./routes/admin-reports");
const siteFormsRouter = require("./routes/site-forms");
const settingsRouter = require("./routes/settings").router;

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
const allowCustomerApi = (req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  return next();
};
app.use("/api/books", allowCustomerApi, booksRouter);
app.use("/api/categories", allowCustomerApi, categoriesRouter);
app.use("/api/customers", allowCustomerApi, customersRouter);
app.use("/api/admin/auth", allowCustomerApi, adminAuthRouter);
app.use("/api/admin/dashboard", allowCustomerApi, adminDashboardRouter);
app.use("/api/admin/orders", allowCustomerApi, adminOrdersRouter);
app.use("/api/admin/customers", allowCustomerApi, adminCustomersRouter);
app.use("/api/admin/reviews", allowCustomerApi, adminReviewsRouter);
app.use("/api/admin/reports", allowCustomerApi, adminReportsRouter);
app.use("/api/admin/settings", allowCustomerApi, settingsRouter);
app.use("/api/settings", allowCustomerApi, settingsRouter);
app.use("/api/site", allowCustomerApi, siteFormsRouter);
app.use("/api/cart", allowCustomerApi, cartRouter);
app.use("/api/wishlist", allowCustomerApi, wishlistRouter);
app.use("/api/orders", allowCustomerApi, ordersRouter);
app.use("/api/reviews", allowCustomerApi, reviewsRouter);
app.use("/api/addresses", allowCustomerApi, addressesRouter);

app.get(["/", "/index.html"], (req, res) => {
  res.sendFile(path.resolve(__dirname, "..", "index.html"));
});
app.get("/app.js", (req, res) => {
  res.sendFile(path.resolve(__dirname, "..", "app.js"));
});
app.get("/styles.css", (req, res) => {
  res.sendFile(path.resolve(__dirname, "..", "styles.css"));
});

app.get("/api/test-db", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      success: true,
      message: "Database connected successfully!",
    });
  } catch (error) {
    console.error("Database connection test failed:", error.message);
    res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

app.post("/api/customers/register", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      message: "Request body must be a JSON object.",
    });
  }

  const { name, email, password } = body;
  const normalizedName = typeof name === "string"
    ? name.trim().replace(/\s+/g, " ")
    : "";
  const nameParts = normalizedName.split(" ");
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(" ");

  if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100) {
    return res.status(400).json({
      success: false,
      message: "Name must include a first and last name, each no longer than 100 characters.",
    });
  }

  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (
    normalizedEmail.length > 254
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid email address is required.",
    });
  }

  if (
    typeof password !== "string"
    || password.length < 8
    || Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters and no more than 72 bytes.",
    });
  }

  try {
    const [existingCustomers] = await pool.execute(
      "SELECT customer_id FROM customers WHERE email = ? LIMIT 1",
      [normalizedEmail],
    );

    if (existingCustomers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      `INSERT INTO customers (first_name, last_name, email, password_hash)
       VALUES (?, ?, ?, ?)`,
      [firstName, lastName, normalizedEmail, passwordHash],
    );

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully.",
      customer: {
        id: result.insertId,
        name: normalizedName,
        email: normalizedEmail,
      },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Customer registration failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to register customer at this time.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`The Reading Nest backend is running at http://localhost:${PORT}`);
});
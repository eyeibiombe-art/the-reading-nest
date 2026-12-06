const crypto = require("node:crypto");
const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../db");
const { authenticateAdmin, hashAdminToken } = require("../middleware/admin-auth");

const router = express.Router();
const SESSION_HOURS = 12;

router.post("/login", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ success: false, message: "Request body must be a JSON object." });
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (
    !email
    || email.length > 254
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || !password
    || Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(401).json({ success: false, message: "Invalid email or password." });
  }

  try {
    const [admins] = await pool.execute(
      `SELECT admin_id, name, email, password_hash
       FROM admins
       WHERE email = ? AND is_active = TRUE
       LIMIT 1`,
      [email],
    );
    if (admins.length === 0 || !(await bcrypt.compare(password, admins[0].password_hash))) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const admin = admins[0];
    const accessToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashAdminToken(accessToken);
    await pool.execute(
      `INSERT INTO admin_sessions (admin_id, token_hash, expires_at)
       VALUES (?, ?, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL ${SESSION_HOURS} HOUR))`,
      [admin.admin_id, tokenHash],
    );

    return res.json({
      success: true,
      accessToken,
      admin: { id: admin.admin_id, name: admin.name, email: admin.email },
    });
  } catch (error) {
   console.error("Administrator sign-in failed:", error);
     return res.status(500).json({ success: false, message: "Unable to sign in at this time." });
  }
});

router.get("/me", authenticateAdmin, (req, res) => {
  res.json({
    success: true,
    admin: { id: req.admin.admin_id, name: req.admin.name, email: req.admin.email },
  });
});

router.post("/logout", authenticateAdmin, async (req, res) => {
  try {
    await pool.execute(
      `UPDATE admin_sessions
       SET revoked_at = CURRENT_TIMESTAMP
       WHERE token_hash = ? AND revoked_at IS NULL`,
      [req.adminTokenHash],
    );
    return res.json({ success: true, message: "You have been signed out." });
  } catch (error) {
    console.error("Administrator sign-out failed:", error.message);
    return res.status(500).json({ success: false, message: "Unable to sign out at this time." });
  }
});

module.exports = router;

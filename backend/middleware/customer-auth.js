const crypto = require("node:crypto");
const pool = require("../db");

function hashCustomerToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function authenticateCustomer(req, res, next) {
  const authorization = req.get("authorization") || "";
  const match = /^Bearer ([a-f\d]{64})$/i.exec(authorization);
  if (!match) {
    return res.status(401).json({
      success: false,
      message: "A valid bearer token is required.",
    });
  }

  const tokenHash = hashCustomerToken(match[1]);
  try {
    const [sessions] = await pool.execute(
      `SELECT c.customer_id, c.first_name, c.last_name, c.email, c.phone, c.created_at
       FROM customer_sessions s
       JOIN customers c ON c.customer_id = s.customer_id
       WHERE s.token_hash = ?
         AND s.expires_at > CURRENT_TIMESTAMP
         AND s.revoked_at IS NULL
       LIMIT 1`,
      [tokenHash],
    );

    if (sessions.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Your session is invalid or has expired. Please sign in again.",
      });
    }

    req.customer = sessions[0];
    req.customerTokenHash = tokenHash;
    return next();
  } catch (error) {
    console.error("Customer authentication failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to verify your session at this time.",
    });
  }
}

module.exports = { authenticateCustomer, hashCustomerToken };

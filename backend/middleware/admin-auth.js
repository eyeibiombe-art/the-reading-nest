const crypto = require("node:crypto");
const pool = require("../db");

function hashAdminToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function authenticateAdmin(req, res, next) {
  const authorization = req.get("authorization") || "";
  const match = /^Bearer ([a-f\d]{64})$/i.exec(authorization);
  if (!match) {
    return res.status(401).json({
      success: false,
      message: "A valid administrator bearer token is required.",
    });
  }

  const tokenHash = hashAdminToken(match[1]);
  try {
    const [admins] = await pool.execute(
      `SELECT a.admin_id, a.name, a.email
       FROM admin_sessions s
       JOIN admins a ON a.admin_id = s.admin_id
       WHERE s.token_hash = ?
         AND s.expires_at > CURRENT_TIMESTAMP
         AND s.revoked_at IS NULL
         AND a.is_active = TRUE
       LIMIT 1`,
      [tokenHash],
    );

    if (admins.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Your administrator session is invalid or has expired. Please sign in again.",
      });
    }

    req.admin = admins[0];
    req.adminTokenHash = tokenHash;
    return next();
  } catch (error) {
    console.error("Administrator authentication failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to verify your administrator session at this time.",
    });
  }
}

module.exports = { authenticateAdmin, hashAdminToken };

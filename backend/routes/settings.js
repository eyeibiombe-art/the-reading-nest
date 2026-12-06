const express = require("express");
const pool = require("../db");
const { authenticateAdmin } = require("../middleware/admin-auth");

const router = express.Router();
const DEFAULT_SETTINGS = {
  storeName: "The Reading Nest",
  supportEmail: "hello@thereadingnest.com",
  freeShippingThreshold: 60000,
  shippingFee: 5950,
};
const SETTINGS_KEYS = {
  storeName: "store_name",
  supportEmail: "support_email",
  freeShippingThreshold: "free_shipping_threshold",
  shippingFee: "shipping_fee",
};

async function getSettings(executor = pool) {
  const [rows] = await executor.execute(
    "SELECT setting_key, setting_value FROM store_settings WHERE setting_key IN (?, ?, ?, ?)",
    Object.values(SETTINGS_KEYS),
  );
  const values = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    const key = Object.keys(SETTINGS_KEYS).find((field) => SETTINGS_KEYS[field] === row.setting_key);
    if (!key) continue;
    values[key] = key === "freeShippingThreshold" || key === "shippingFee"
      ? Number(row.setting_value)
      : row.setting_value;
  }
  return values;
}

function validateSettings(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object." };
  }
  const fields = Object.keys(body);
  const unsupportedField = fields.find((field) => !Object.prototype.hasOwnProperty.call(SETTINGS_KEYS, field));
  if (unsupportedField) return { error: `Unsupported setting: ${unsupportedField}.` };
  if (fields.length === 0) return { error: "At least one setting is required." };
  const values = {};
  for (const field of fields) {
    const value = body[field];
    if (field === "storeName") {
      if (typeof value !== "string" || !value.trim() || value.trim().length > 120) {
        return { error: "storeName must contain 1 to 120 characters." };
      }
      values[field] = value.trim();
    } else if (field === "supportEmail") {
      if (
        typeof value !== "string"
        || value.trim().length > 254
        || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
      ) {
        return { error: "supportEmail must be a valid email address." };
      }
      values[field] = value.trim().toLowerCase();
    } else if (
      !Number.isSafeInteger(value)
      || value < 0
      || value > 1000000000
    ) {
      return { error: `${field} must be a whole Naira amount between 0 and 1,000,000,000.` };
    } else {
      values[field] = value;
    }
  }
  return { values };
}

router.get("/", async (req, res) => {
  try {
    const settings = await getSettings();
    return res.set("Cache-Control", "no-store").json({ success: true, settings });
  } catch (error) {
    console.error("Loading store settings failed:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load store settings." });
  }
});

router.patch("/", authenticateAdmin, async (req, res) => {
  const { values, error } = validateSettings(req.body);
  if (error) return res.status(400).json({ success: false, message: error });

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    for (const [field, value] of Object.entries(values)) {
      await connection.execute(
        `INSERT INTO store_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [SETTINGS_KEYS[field], String(value)],
      );
    }
    const settings = await getSettings(connection);
    await connection.commit();
    return res.json({
      success: true,
      message: "Store settings saved.",
      settings,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Store settings rollback failed:", rollbackError.message);
      }
    }
    console.error("Saving store settings failed:", error.message);
    return res.status(500).json({ success: false, message: "Unable to save store settings." });
  } finally {
    if (connection) connection.release();
  }
});

module.exports = { router, getSettings };

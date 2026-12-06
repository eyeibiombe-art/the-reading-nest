const express = require("express");
const pool = require("../db");
const { authenticateCustomer } = require("../middleware/customer-auth");

const router = express.Router();
const addressFields = {
  label: ["label", 80, false],
  recipientName: ["recipient_name", 201, true],
  phone: ["phone", 30, true],
  addressLine1: ["address_line1", 255, true],
  addressLine2: ["address_line2", 255, false],
  city: ["city", 100, true],
  stateOrRegion: ["state_or_region", 100, false],
  postalCode: ["postal_code", 20, false],
  country: ["country", 100, true],
};
const defaultFields = {
  isDefaultShipping: "is_default_shipping",
  isDefaultBilling: "is_default_billing",
};

function isPositiveId(value) {
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}

function validateAddressInput(body, partial) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object." };
  }
  const keys = Object.keys(body);
  const allowedFields = new Set([...Object.keys(addressFields), ...Object.keys(defaultFields)]);
  const unsupportedField = keys.find((field) => !allowedFields.has(field));
  if (unsupportedField) {
    return { error: `Unsupported address field: ${unsupportedField}.` };
  }
  if (partial && keys.length === 0) {
    return { error: "At least one address field must be provided." };
  }

  const values = {};
  for (const [field, [column, maxLength, required]] of Object.entries(addressFields)) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) {
      if (!partial && required) return { error: `${field} is required.` };
      continue;
    }
    const rawValue = body[field];
    if (rawValue === null && !required) {
      values[column] = null;
      continue;
    }
    if (typeof rawValue !== "string") {
      return { error: `${field} must be a string${required ? "" : " or null"}.` };
    }
    const value = rawValue.trim();
    if (required && !value) return { error: `${field} is required.` };
    if (value.length > maxLength) {
      return { error: `${field} must be no more than ${maxLength} characters.` };
    }
    values[column] = value || null;
  }
  for (const [field, column] of Object.entries(defaultFields)) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) continue;
    if (typeof body[field] !== "boolean") {
      return { error: `${field} must be a boolean.` };
    }
    values[column] = body[field];
  }
  if (!partial) {
    if (!Object.prototype.hasOwnProperty.call(values, "is_default_shipping")) {
      values.is_default_shipping = false;
    }
    if (!Object.prototype.hasOwnProperty.call(values, "is_default_billing")) {
      values.is_default_billing = false;
    }
  }
  return { values };
}

async function readAddresses(executor, customerId) {
  const [addresses] = await executor.execute(
    `SELECT address_id, label, recipient_name, phone, address_line1,
       address_line2, city, state_or_region, postal_code, country,
       is_default_shipping, is_default_billing,
       DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at,
       DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
     FROM addresses
     WHERE customer_id = ?
     ORDER BY is_default_shipping DESC, is_default_billing DESC, address_id DESC`,
    [customerId],
  );
  return addresses;
}

function handleDatabaseError(res, error, operation) {
  console.error(`${operation} failed:`, error.message);
  return res.status(500).json({
    success: false,
    message: "A database error occurred while processing your addresses.",
  });
}

router.get("/", authenticateCustomer, async (req, res) => {
  try {
    return res.json({
      success: true,
      addresses: await readAddresses(pool, req.customer.customer_id),
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Listing customer addresses");
  }
});

router.post("/", authenticateCustomer, async (req, res) => {
  const { values, error } = validateAddressInput(req.body, false);
  if (error) return res.status(400).json({ success: false, message: error });

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    if (values.is_default_shipping) {
      await connection.execute(
        "UPDATE addresses SET is_default_shipping = FALSE WHERE customer_id = ?",
        [req.customer.customer_id],
      );
    }
    if (values.is_default_billing) {
      await connection.execute(
        "UPDATE addresses SET is_default_billing = FALSE WHERE customer_id = ?",
        [req.customer.customer_id],
      );
    }
    const fields = Object.keys(values);
    const [result] = await connection.execute(
      `INSERT INTO addresses (customer_id, ${fields.map((field) => `\`${field}\``).join(", ")})
       VALUES (?, ${fields.map(() => "?").join(", ")})`,
      [req.customer.customer_id, ...Object.values(values)],
    );
    const addresses = await readAddresses(connection, req.customer.customer_id);
    await connection.commit();
    const address = addresses.find((item) => String(item.address_id) === String(result.insertId));
    return res.status(201).json({
      success: true,
      message: "Address saved successfully.",
      address,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Address create rollback failed:", rollbackError.message);
      }
    }
    return handleDatabaseError(res, error, "Creating customer address");
  } finally {
    if (connection) connection.release();
  }
});

router.patch("/:addressId", authenticateCustomer, async (req, res) => {
  if (!isPositiveId(req.params.addressId)) {
    return res.status(400).json({ success: false, message: "addressId must be a positive integer." });
  }
  const { values, error } = validateAddressInput(req.body, true);
  if (error) return res.status(400).json({ success: false, message: error });

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [existing] = await connection.execute(
      "SELECT address_id FROM addresses WHERE address_id = ? AND customer_id = ? FOR UPDATE",
      [req.params.addressId, req.customer.customer_id],
    );
    if (existing.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Address not found." });
    }
    if (values.is_default_shipping === true) {
      await connection.execute(
        "UPDATE addresses SET is_default_shipping = FALSE WHERE customer_id = ?",
        [req.customer.customer_id],
      );
    }
    if (values.is_default_billing === true) {
      await connection.execute(
        "UPDATE addresses SET is_default_billing = FALSE WHERE customer_id = ?",
        [req.customer.customer_id],
      );
    }
    const fields = Object.keys(values);
    await connection.execute(
      `UPDATE addresses
       SET ${fields.map((field) => `\`${field}\` = ?`).join(", ")}
       WHERE address_id = ? AND customer_id = ?`,
      [...Object.values(values), req.params.addressId, req.customer.customer_id],
    );
    const addresses = await readAddresses(connection, req.customer.customer_id);
    await connection.commit();
    return res.json({
      success: true,
      message: "Address updated successfully.",
      address: addresses.find((item) => String(item.address_id) === req.params.addressId),
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Address update rollback failed:", rollbackError.message);
      }
    }
    return handleDatabaseError(res, error, "Updating customer address");
  } finally {
    if (connection) connection.release();
  }
});

router.delete("/:addressId", authenticateCustomer, async (req, res) => {
  if (!isPositiveId(req.params.addressId)) {
    return res.status(400).json({ success: false, message: "addressId must be a positive integer." });
  }
  try {
    const [result] = await pool.execute(
      "DELETE FROM addresses WHERE address_id = ? AND customer_id = ?",
      [req.params.addressId, req.customer.customer_id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Address not found." });
    }
    return res.json({ success: true, message: "Address deleted successfully." });
  } catch (error) {
    return handleDatabaseError(res, error, "Deleting customer address");
  }
});

module.exports = router;

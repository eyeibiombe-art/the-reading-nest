const express = require("express");
const pool = require("../db");
const { authenticateAdmin } = require("../middleware/admin-auth");

const router = express.Router();
const allowedFields = new Set(["name", "slug", "description", "is_active"]);
const categorySelect = `
  SELECT c.*,
    (SELECT COUNT(*) FROM books b WHERE b.category_id = c.category_id) AS book_count
  FROM categories c`;

function isPositiveId(value) {
  return typeof value === "string"
    && /^[1-9]\d*$/.test(value)
    && Number.isSafeInteger(Number(value));
}

function createSlug(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function validateCategoryInput(body, partial) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object." };
  }

  const keys = Object.keys(body);
  const unsupportedField = keys.find((key) => !allowedFields.has(key));
  if (unsupportedField) {
    return { error: `Unsupported category field: ${unsupportedField}.` };
  }
  if (partial && keys.length === 0) {
    return { error: "At least one category field must be provided." };
  }
  if (!partial && !keys.includes("name")) {
    return { error: "name is required." };
  }

  const values = {};
  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

  if (has("name")) {
    if (typeof body.name !== "string") {
      return { error: "name must be a string." };
    }
    const name = body.name.trim();
    if (!name || name.length > 120) {
      return { error: "name must contain 1 to 120 characters." };
    }
    values.name = name;
  }

  if (has("slug")) {
    if (typeof body.slug !== "string") {
      return { error: "slug must be a string." };
    }
    const slug = body.slug.trim().toLowerCase();
    if (
      !slug
      || slug.length > 140
      || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ) {
      return {
        error: "slug must be 1 to 140 characters using lowercase letters, numbers, and hyphens.",
      };
    }
    values.slug = slug;
  } else if (has("name")) {
    const slug = createSlug(values.name);
    if (!slug || slug.length > 140) {
      return { error: "A valid slug could not be generated from name; provide a slug." };
    }
    values.slug = slug;
  }

  if (has("description")) {
    if (body.description !== null && typeof body.description !== "string") {
      return { error: "description must be a string or null." };
    }
    if (
      typeof body.description === "string"
      && body.description.length > 65535
    ) {
      return { error: "description must be no more than 65535 characters." };
    }
    values.description = body.description === null ? null : body.description.trim();
  }

  if (has("is_active")) {
    if (typeof body.is_active !== "boolean") {
      return { error: "is_active must be a boolean." };
    }
    values.is_active = body.is_active;
  }

  return { values };
}

function handleDatabaseError(res, error, operation) {
  if (error.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      success: false,
      message: "A category with this name or slug already exists.",
    });
  }
  if (error.code === "ER_ROW_IS_REFERENCED_2") {
    return res.status(409).json({
      success: false,
      message: "This category contains books and cannot be deleted.",
    });
  }

  console.error(`${operation} failed:`, error.message);
  return res.status(500).json({
    success: false,
    message: "A database error occurred while processing the category request.",
  });
}

router.get("/", async (req, res) => {
  try {
    const [categories] = await pool.query(`${categorySelect} ORDER BY c.name ASC`);
    return res.json({ success: true, categories });
  } catch (error) {
    return handleDatabaseError(res, error, "Listing categories");
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (!isPositiveId(id)) {
    return res.status(400).json({
      success: false,
      message: "Category ID must be a positive integer.",
    });
  }

  try {
    const [categories] = await pool.execute(`${categorySelect} WHERE c.category_id = ?`, [id]);
    if (categories.length === 0) {
      return res.status(404).json({ success: false, message: "Category not found." });
    }
    return res.json({ success: true, category: categories[0] });
  } catch (error) {
    return handleDatabaseError(res, error, "Getting category");
  }
});

router.post("/", authenticateAdmin, async (req, res) => {
  const { values, error } = validateCategoryInput(req.body, false);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  try {
    const fields = Object.keys(values);
    const [result] = await pool.execute(
      `INSERT INTO categories (${fields.map((field) => `\`${field}\``).join(", ")})
       VALUES (${fields.map(() => "?").join(", ")})`,
      Object.values(values),
    );
    const [categories] = await pool.execute(
      `${categorySelect} WHERE c.category_id = ?`,
      [result.insertId],
    );
    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category: categories[0],
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Creating category");
  }
});

async function updateCategory(req, res) {
  const { id } = req.params;
  if (!isPositiveId(id)) {
    return res.status(400).json({
      success: false,
      message: "Category ID must be a positive integer.",
    });
  }

  const { values, error } = validateCategoryInput(req.body, true);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  try {
    const [existingCategories] = await pool.execute(
      "SELECT category_id, slug FROM categories WHERE category_id = ?",
      [id],
    );
    if (existingCategories.length === 0) {
      return res.status(404).json({ success: false, message: "Category not found." });
    }

    if (
      Object.prototype.hasOwnProperty.call(req.body, "name")
      && !Object.prototype.hasOwnProperty.call(req.body, "slug")
    ) {
      values.slug = createSlug(values.name);
      if (!values.slug || values.slug.length > 140) {
        return res.status(400).json({
          success: false,
          message: "A valid slug could not be generated from name; provide a slug.",
        });
      }
    }

    const fields = Object.keys(values);
    await pool.execute(
      `UPDATE categories SET ${fields.map((field) => `\`${field}\` = ?`).join(", ")}
       WHERE category_id = ?`,
      [...Object.values(values), id],
    );
    const [categories] = await pool.execute(
      `${categorySelect} WHERE c.category_id = ?`,
      [id],
    );
    return res.json({
      success: true,
      message: "Category updated successfully.",
      category: categories[0],
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Updating category");
  }
}

async function deleteCategory(req, res) {
  const { id } = req.params;
  if (!isPositiveId(id)) {
    return res.status(400).json({
      success: false,
      message: "Category ID must be a positive integer.",
    });
  }

  try {
    const [result] = await pool.execute(
      "DELETE FROM categories WHERE category_id = ?",
      [id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Category not found." });
    }
    return res.json({ success: true, message: "Category deleted successfully." });
  } catch (error) {
    return handleDatabaseError(res, error, "Deleting category");
  }
}

router.put("/:id", authenticateAdmin, updateCategory);
router.patch("/:id", authenticateAdmin, updateCategory);
router.delete("/:id", authenticateAdmin, deleteCategory);

module.exports = router;

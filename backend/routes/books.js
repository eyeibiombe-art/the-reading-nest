const express = require("express");
const pool = require("../db");
const { authenticateAdmin } = require("../middleware/admin-auth");

const router = express.Router();

const allowedFields = new Set([
  "category_id",
  "sku",
  "isbn",
  "title",
  "author",
  "description",
  "publisher",
  "publication_date",
  "page_count",
  "price",
  "currency",
  "stock_quantity",
  "cover_image_url",
  "is_active",
]);

const requiredFields = ["category_id", "sku", "title", "author", "price"];

const bookSelect = `
  SELECT b.book_id, b.category_id, b.sku, b.isbn, b.title, b.author,
    b.description, b.publisher,
    DATE_FORMAT(b.publication_date, '%Y-%m-%d') AS publication_date,
    b.page_count, b.price, b.currency, b.stock_quantity, b.cover_image_url,
    b.is_active, b.created_at, b.updated_at,
    c.name AS category_name, c.slug AS category_slug,
    COALESCE(review_summary.average_rating, 0) AS average_rating,
    COALESCE(review_summary.rating_count, 0) AS rating_count
  FROM books b
  JOIN categories c ON c.category_id = b.category_id
  LEFT JOIN (
    SELECT book_id, ROUND(AVG(rating), 1) AS average_rating, COUNT(*) AS rating_count
    FROM reviews
    WHERE is_approved = TRUE
    GROUP BY book_id
  ) review_summary ON review_summary.book_id = b.book_id`;

function isPositiveId(value) {
  return typeof value === "string"
    && /^[1-9]\d*$/.test(value)
    && Number.isSafeInteger(Number(value));
}

function validateBookInput(body, partial) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object." };
  }

  const keys = Object.keys(body);
  const unsupportedField = keys.find((key) => !allowedFields.has(key));

  if (unsupportedField) {
    return { error: `Unsupported book field: ${unsupportedField}.` };
  }

  if (partial && keys.length === 0) {
    return { error: "At least one book field must be provided." };
  }

  if (!partial) {
    const missingField = requiredFields.find((field) => !keys.includes(field));

    if (missingField) {
      return { error: `${missingField} is required.` };
    }
  }

  const values = {};
  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

  const setText = (field, maxLength, options) => {
    if (!has(field)) return null;

    const value = body[field];

    if (value === null && options.nullable) {
      values[field] = null;
      return null;
    }

    if (typeof value !== "string") {
      return `${field} must be a string.`;
    }

    const normalized = value.trim();

    if (options.required && !normalized) {
      return `${field} cannot be empty.`;
    }

    if (normalized.length > maxLength) {
      return `${field} must be no more than ${maxLength} characters.`;
    }

    values[field] = options.emptyAsNull && !normalized ? null : normalized;
    return null;
  };

  if (has("category_id")) {
    const value = body.category_id;

    if (!Number.isSafeInteger(value) || value < 1) {
      return { error: "category_id must be a positive integer." };
    }

    values.category_id = value;
  }

  const textFields = [
    ["sku", 64, { required: true }],
    ["isbn", 17, { nullable: true, emptyAsNull: true }],
    ["title", 255, { required: true }],
    ["author", 255, { required: true }],
    ["description", 65535, { nullable: true }],
    ["publisher", 180, { nullable: true, emptyAsNull: true }],
  ];

  for (const [field, maxLength, options] of textFields) {
    const error = setText(field, maxLength, options);
    if (error) return { error };
  }

  if (has("price")) {
    if (
      typeof body.price !== "number"
      || !Number.isFinite(body.price)
      || body.price < 0
      || body.price > 9999999999.99
    ) {
      return { error: "price must be a non-negative number within the supported range." };
    }

    values.price = body.price;
  }

  if (has("currency")) {
    if (typeof body.currency !== "string" || !/^[A-Za-z]{3}$/.test(body.currency)) {
      return { error: "currency must be a three-letter currency code." };
    }

    values.currency = body.currency.toUpperCase();
  }

  if (has("stock_quantity")) {
    if (
      !Number.isSafeInteger(body.stock_quantity)
      || body.stock_quantity < 0
      || body.stock_quantity > 2147483647
    ) {
      return { error: "stock_quantity must be a non-negative integer." };
    }

    values.stock_quantity = body.stock_quantity;
  }

  if (has("page_count")) {
    if (body.page_count === null) {
      values.page_count = null;
    } else if (
      !Number.isSafeInteger(body.page_count)
      || body.page_count < 1
      || body.page_count > 65535
    ) {
      return { error: "page_count must be a positive integer no greater than 65535." };
    } else {
      values.page_count = body.page_count;
    }
  }

  if (has("publication_date")) {
    const value = body.publication_date;

    if (value === null) {
      values.publication_date = null;
    } else if (typeof value !== "string") {
      return { error: "publication_date must be a YYYY-MM-DD date or null." };
    } else {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

      if (!match) {
        return { error: "publication_date must be a YYYY-MM-DD date or null." };
      }

      const [, yearText, monthText, dayText] = match;
      const year = Number(yearText);
      const month = Number(monthText);
      const day = Number(dayText);
      const date = new Date(Date.UTC(year, month - 1, day));

      if (
        year < 1000
        || date.getUTCFullYear() !== year
        || date.getUTCMonth() !== month - 1
        || date.getUTCDate() !== day
      ) {
        return { error: "publication_date must be a valid YYYY-MM-DD date." };
      }

      values.publication_date = value;
    }
  }

  if (has("cover_image_url")) {
    const error = setText("cover_image_url", 2048, {
      nullable: true,
      emptyAsNull: true,
    });

    if (error) return { error };

    if (values.cover_image_url !== null) {
      let imageUrl;

      try {
        imageUrl = new URL(values.cover_image_url);
      } catch {
        return { error: "cover_image_url must be a valid HTTP or HTTPS URL." };
      }

      if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
        return { error: "cover_image_url must be a valid HTTP or HTTPS URL." };
      }
    }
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
      message: "A book with this SKU or ISBN already exists.",
    });
  }

  if (error.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({
      success: false,
      message: "The selected category does not exist.",
    });
  }

  if (error.code === "ER_ROW_IS_REFERENCED_2") {
    return res.status(409).json({
      success: false,
      message: "This book is associated with an order or review and cannot be deleted.",
    });
  }

  console.error(`${operation} failed:`, error.message);

  return res.status(500).json({
    success: false,
    message: "A database error occurred while processing the book request.",
  });
}

router.get("/", async (req, res) => {
  try {
    const [books] = await pool.query(`${bookSelect} ORDER BY b.title ASC`);
    return res.json({ success: true, books });
  } catch (error) {
    return handleDatabaseError(res, error, "Listing books");
  }
});

router.get("/search", async (req, res) => {
  const query = req.query.q;

  if (typeof query !== "string" || !query.trim() || query.trim().length > 100) {
    return res.status(400).json({
      success: false,
      message: "A search query between 1 and 100 characters is required.",
    });
  }

  try {
    const pattern = `%${query.trim()}%`;

    const [books] = await pool.execute(
      `${bookSelect}
       WHERE b.title LIKE ?
          OR b.author LIKE ?
          OR b.isbn LIKE ?
          OR b.sku LIKE ?
          OR c.name LIKE ?
       ORDER BY b.title ASC`,
      [pattern, pattern, pattern, pattern, pattern],
    );

    return res.json({ success: true, books });
  } catch (error) {
    return handleDatabaseError(res, error, "Searching books");
  }
});

router.get("/category/:categoryId", async (req, res) => {
  const { categoryId } = req.params;

  if (!isPositiveId(categoryId)) {
    return res.status(400).json({
      success: false,
      message: "categoryId must be a positive integer.",
    });
  }

  try {
    const [categories] = await pool.execute(
      "SELECT category_id FROM categories WHERE category_id = ?",
      [categoryId],
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const [books] = await pool.execute(
      `${bookSelect} WHERE b.category_id = ? ORDER BY b.title ASC`,
      [categoryId],
    );

    return res.json({ success: true, books });
  } catch (error) {
    return handleDatabaseError(res, error, "Filtering books by category");
  }
});

// ONE-TIME COVER IMPORT
// Finds and saves Google Books cover images for books without covers.

function normalizeBookText(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

router.post("/covers/fill-missing", authenticateAdmin, async (req, res) => {
  try {
    const [books] = await pool.query(
      `SELECT book_id, title, author
       FROM books
       WHERE cover_image_url IS NULL OR cover_image_url = ''
       ORDER BY book_id ASC`
    );

    const updated = [];
    const notFound = [];

    for (const book of books) {
      try {
        const search = `intitle:${book.title} inauthor:${book.author}`;

        const apiUrl =
          `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(search)}&maxResults=10&printType=books`;

        const response = await fetch(apiUrl, {
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          notFound.push({
            book_id: book.book_id,
            title: book.title,
            reason: "Google Books search failed",
          });
          continue;
        }

        const data = await response.json();
        const expectedTitle = normalizeBookText(book.title);
        const expectedAuthor = normalizeBookText(book.author);

        const match = (data.items || []).find((item) => {
          const info = item.volumeInfo || {};
          const actualTitle = normalizeBookText(info.title);
          const actualAuthors = normalizeBookText((info.authors || []).join(" "));

          return actualTitle === expectedTitle
            && actualAuthors.includes(expectedAuthor);
        });

        const imageUrl =
          match?.volumeInfo?.imageLinks?.thumbnail
          || match?.volumeInfo?.imageLinks?.smallThumbnail;

        if (!imageUrl) {
          notFound.push({
            book_id: book.book_id,
            title: book.title,
            reason: "No matching cover image found",
          });
          continue;
        }

        const secureImageUrl = imageUrl.replace(/^http:\/\//i, "https://");

        await pool.execute(
          "UPDATE books SET cover_image_url = ? WHERE book_id = ?",
          [secureImageUrl, book.book_id]
        );

        updated.push({
          book_id: book.book_id,
          title: book.title,
        });
      } catch (bookError) {
        console.error(`Cover lookup failed for ${book.title}:`, bookError.message);

        notFound.push({
          book_id: book.book_id,
          title: book.title,
          reason: "Lookup error",
        });
      }
    }

    return res.json({
      success: true,
      message: `Saved ${updated.length} book cover(s).`,
      updated_count: updated.length,
      not_found_count: notFound.length,
      updated,
      not_found: notFound,
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Filling missing book covers");
  }
});

router.get("/:id/reviews", async (req, res) => {
  const { id } = req.params;

  if (!isPositiveId(id)) {
    return res.status(400).json({
      success: false,
      message: "Book ID must be a positive integer.",
    });
  }

  try {
    const [books] = await pool.execute(
      "SELECT book_id FROM books WHERE book_id = ?",
      [id],
    );

    if (books.length === 0) {
      return res.status(404).json({ success: false, message: "Book not found." });
    }

    const [reviews] = await pool.execute(
      `SELECT r.review_id, r.rating, r.title, r.review_text,
         CONCAT(c.first_name, ' ', LEFT(c.last_name, 1), '.') AS reviewer_name,
         DATE_FORMAT(r.created_at, '%Y-%m-%d %H:%i:%s') AS created_at,
         DATE_FORMAT(r.updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
       FROM reviews r
       JOIN customers c ON c.customer_id = r.customer_id
       WHERE r.book_id = ? AND r.is_approved = TRUE
       ORDER BY r.created_at DESC, r.review_id DESC`,
      [id],
    );

    const [[summary]] = await pool.execute(
      `SELECT COALESCE(ROUND(AVG(rating), 1), 0) AS average_rating,
         COUNT(*) AS rating_count
       FROM reviews
       WHERE book_id = ? AND is_approved = TRUE`,
      [id],
    );

    return res.json({
      success: true,
      summary: {
        averageRating: Number(summary.average_rating),
        ratingCount: Number(summary.rating_count),
      },
      reviews,
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Listing book reviews");
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (!isPositiveId(id)) {
    return res.status(400).json({
      success: false,
      message: "Book ID must be a positive integer.",
    });
  }

  try {
    const [books] = await pool.execute(
      `${bookSelect} WHERE b.book_id = ?`,
      [id],
    );

    if (books.length === 0) {
      return res.status(404).json({ success: false, message: "Book not found." });
    }

    return res.json({ success: true, book: books[0] });
  } catch (error) {
    return handleDatabaseError(res, error, "Getting book");
  }
});

router.post("/", authenticateAdmin, async (req, res) => {
  const { values, error } = validateBookInput(req.body, false);

  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  try {
    const fields = Object.keys(values);
    const placeholders = fields.map(() => "?").join(", ");

    const [result] = await pool.execute(
      `INSERT INTO books (${fields.map((field) => `\`${field}\``).join(", ")})
       VALUES (${placeholders})`,
      Object.values(values),
    );

    const [books] = await pool.execute(
      `${bookSelect} WHERE b.book_id = ?`,
      [result.insertId],
    );

    return res.status(201).json({
      success: true,
      message: "Book created successfully.",
      book: books[0],
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Creating book");
  }
});

async function updateBook(req, res) {
  const { id } = req.params;

  if (!isPositiveId(id)) {
    return res.status(400).json({
      success: false,
      message: "Book ID must be a positive integer.",
    });
  }

  const { values, error } = validateBookInput(req.body, true);

  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  try {
    const [existingBooks] = await pool.execute(
      "SELECT book_id FROM books WHERE book_id = ?",
      [id],
    );

    if (existingBooks.length === 0) {
      return res.status(404).json({ success: false, message: "Book not found." });
    }

    const fields = Object.keys(values);

    await pool.execute(
      `UPDATE books SET ${fields.map((field) => `\`${field}\` = ?`).join(", ")}
       WHERE book_id = ?`,
      [...Object.values(values), id],
    );

    const [books] = await pool.execute(
      `${bookSelect} WHERE b.book_id = ?`,
      [id],
    );

    return res.json({
      success: true,
      message: "Book updated successfully.",
      book: books[0],
    });
  } catch (error) {
    return handleDatabaseError(res, error, "Updating book");
  }
}

async function deleteBook(req, res) {
  const { id } = req.params;

  if (!isPositiveId(id)) {
    return res.status(400).json({
      success: false,
      message: "Book ID must be a positive integer.",
    });
  }

  try {
    const [result] = await pool.execute(
      "DELETE FROM books WHERE book_id = ?",
      [id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Book not found." });
    }

    return res.json({ success: true, message: "Book deleted successfully." });
  } catch (error) {
    return handleDatabaseError(res, error, "Deleting book");
  }
}

router.put("/:id", authenticateAdmin, updateBook);
router.patch("/:id", authenticateAdmin, updateBook);
router.delete("/:id", authenticateAdmin, deleteBook);

module.exports = router;
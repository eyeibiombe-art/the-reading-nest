const express = require("express");
const pool = require("../db");

const router = express.Router();

function isValidEmail(value) {
  return typeof value === "string"
    && value.length <= 254
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

router.post("/newsletter", async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: "Enter a valid email address." });
  }
  try {
    await pool.execute(
      `INSERT INTO newsletter_subscribers (email)
       VALUES (?)
       ON DUPLICATE KEY UPDATE is_subscribed = TRUE`,
      [email],
    );
    return res.status(201).json({
      success: true,
      message: "Your subscription is saved. Newsletter delivery isn’t configured in this demo yet.",
    });
  } catch (error) {
    console.error("Saving newsletter subscription failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "We couldn’t save your subscription. Please try again.",
    });
  }
});

router.post("/contact", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ success: false, message: "Request body must be a JSON object." });
  }
  const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const topic = typeof body.topic === "string" ? body.topic.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const allowedTopics = new Set(["A book recommendation", "An existing order", "Something else"]);
  if (!name || name.length > 150) {
    return res.status(400).json({ success: false, message: "Name must contain 1 to 150 characters." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: "Enter a valid email address." });
  }
  if (!allowedTopics.has(topic)) {
    return res.status(400).json({ success: false, message: "Choose a valid message topic." });
  }
  if (!message || message.length > 5000) {
    return res.status(400).json({ success: false, message: "Message must contain 1 to 5000 characters." });
  }
  try {
    await pool.execute(
      `INSERT INTO contact_messages (name, email, topic, message)
       VALUES (?, ?, ?, ?)`,
      [name, email, topic, message],
    );
    return res.status(201).json({
      success: true,
      message: "Your message has been saved. This demo doesn’t send automatic email notifications.",
    });
  } catch (error) {
    console.error("Saving contact message failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "We couldn’t send your message. Please try again.",
    });
  }
});

module.exports = router;

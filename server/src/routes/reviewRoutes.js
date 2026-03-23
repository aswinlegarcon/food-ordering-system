const express = require("express");
const pool = require("../config/db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, async (req, res) => {
  try {
    const { foodItemId, rating, comment } = req.body;

    if (!foodItemId || !rating) {
      return res.status(400).json({ message: "foodItemId and rating are required." });
    }

    await pool.query(
      `INSERT INTO reviews (user_id, food_item_id, rating, comment)
      VALUES (?, ?, ?, ?)`,
      [req.user.id, foodItemId, rating, comment || null]
    );

    return res.status(201).json({ message: "Review submitted successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to submit review.", error: error.message });
  }
});

router.get("/food/:foodItemId", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.name AS user_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.food_item_id = ?
      ORDER BY r.created_at DESC`,
      [req.params.foodItemId]
    );

    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch reviews.", error: error.message });
  }
});

module.exports = router;

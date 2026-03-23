const express = require("express");
const pool = require("../config/db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/profile", authenticate, async (req, res) => {
  try {
    const [users] = await pool.query(
      "SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?",
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json(users[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch profile.", error: error.message });
  }
});

router.put("/profile", authenticate, async (req, res) => {
  try {
    const { name, phone } = req.body;
    await pool.query("UPDATE users SET name = ?, phone = ? WHERE id = ?", [name, phone, req.user.id]);
    return res.json({ message: "Profile updated successfully." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update profile.", error: error.message });
  }
});

router.get("/addresses", authenticate, async (req, res) => {
  try {
    const [addresses] = await pool.query(
      "SELECT id, label, address_line, city, state, postal_code, is_default FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC",
      [req.user.id]
    );

    return res.json(addresses);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch addresses.", error: error.message });
  }
});

router.post("/addresses", authenticate, async (req, res) => {
  try {
    const { label, addressLine, city, state, postalCode, isDefault } = req.body;

    if (isDefault) {
      await pool.query("UPDATE addresses SET is_default = 0 WHERE user_id = ?", [req.user.id]);
    }

    const [result] = await pool.query(
      `INSERT INTO addresses
      (user_id, label, address_line, city, state, postal_code, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, label, addressLine, city, state, postalCode, isDefault ? 1 : 0]
    );

    return res.status(201).json({ message: "Address added.", id: result.insertId });
  } catch (error) {
    return res.status(500).json({ message: "Failed to add address.", error: error.message });
  }
});

module.exports = router;

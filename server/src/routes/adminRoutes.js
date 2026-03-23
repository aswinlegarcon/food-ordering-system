const express = require("express");
const pool = require("../config/db");
const { authenticate, authorizeAdmin } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate, authorizeAdmin);

router.get("/users", async (req, res) => {
  try {
    const [users] = await pool.query(
      "SELECT id, name, email, phone, role, created_at FROM users ORDER BY id DESC"
    );
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch users.", error: error.message });
  }
});

router.get("/orders", async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.id, o.total_amount, o.status, o.payment_method, o.payment_status, o.created_at,
      CASE WHEN o.payment_screenshot IS NOT NULL THEN 1 ELSE 0 END AS has_payment_screenshot,
      u.name AS user_name, u.email AS user_email,
      COALESCE(
        (
          SELECT SUM(oi.quantity)
          FROM order_items oi
          WHERE oi.order_id = o.id
        ),
        0
      ) AS total_units,
      COALESCE(
        (
          SELECT GROUP_CONCAT(CONCAT(f.name, ' x', oi.quantity) ORDER BY f.name SEPARATOR ' | ')
          FROM order_items oi
          JOIN food_items f ON f.id = oi.food_item_id
          WHERE oi.order_id = o.id
        ),
        'No items'
      ) AS items_summary
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC`
    );
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch orders.", error: error.message });
  }
});

router.get("/orders/:id/payment-screenshot", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT payment_screenshot, payment_screenshot_mime FROM orders WHERE id = ?",
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    const row = rows[0];
    if (!row.payment_screenshot) {
      return res.status(404).json({ message: "No screenshot for this order." });
    }

    res.set("Content-Type", row.payment_screenshot_mime || "image/png");
    return res.send(row.payment_screenshot);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch payment screenshot.", error: error.message });
  }
});

router.put("/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
    return res.json({ message: "Order status updated." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update order status.", error: error.message });
  }
});

router.post("/food", async (req, res) => {
  try {
    const {
      categoryId,
      name,
      description,
      price,
      calories,
      dietType,
      imageUrl,
      prepTimeMinutes,
      isAvailable
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO food_items
      (category_id, name, description, price, calories, diet_type, image_url, prep_time_minutes, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        categoryId,
        name,
        description,
        price,
        calories,
        dietType,
        imageUrl,
        prepTimeMinutes,
        isAvailable ? 1 : 0
      ]
    );

    return res.status(201).json({ message: "Food item added.", id: result.insertId });
  } catch (error) {
    return res.status(500).json({ message: "Failed to add food item.", error: error.message });
  }
});

router.put("/food/:id", async (req, res) => {
  try {
    const {
      categoryId,
      name,
      description,
      price,
      calories,
      dietType,
      imageUrl,
      prepTimeMinutes,
      isAvailable
    } = req.body;

    await pool.query(
      `UPDATE food_items
      SET category_id = ?, name = ?, description = ?, price = ?, calories = ?,
      diet_type = ?, image_url = ?, prep_time_minutes = ?, is_available = ?
      WHERE id = ?`,
      [
        categoryId,
        name,
        description,
        price,
        calories,
        dietType,
        imageUrl,
        prepTimeMinutes,
        isAvailable ? 1 : 0,
        req.params.id
      ]
    );

    return res.json({ message: "Food item updated." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update food item.", error: error.message });
  }
});

router.delete("/food/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM food_items WHERE id = ?", [req.params.id]);
    return res.json({ message: "Food item deleted." });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete food item.", error: error.message });
  }
});

router.get("/analytics", async (req, res) => {
  try {
    const [ordersPerDay] = await pool.query(
      `SELECT DATE(created_at) AS order_date, COUNT(*) AS total_orders
      FROM orders
      GROUP BY DATE(created_at)
      ORDER BY order_date DESC
      LIMIT 7`
    );

    const [topItems] = await pool.query(
      `SELECT f.name, SUM(oi.quantity) AS total_quantity
      FROM order_items oi
      JOIN food_items f ON oi.food_item_id = f.id
      GROUP BY f.name
      ORDER BY total_quantity DESC
      LIMIT 5`
    );

    const [[summary]] = await pool.query(
      `SELECT
      COUNT(*) AS total_orders,
      SUM(total_amount) AS revenue,
      SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_orders
      FROM orders`
    );

    return res.json({ ordersPerDay, topItems, summary });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch analytics.", error: error.message });
  }
});

module.exports = router;

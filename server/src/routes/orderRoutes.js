const express = require("express");
const multer = require("multer");
const pool = require("../config/db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.post("/checkout", authenticate, upload.single("paymentScreenshot"), async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const bodyItems = typeof req.body.items === "string" ? JSON.parse(req.body.items) : req.body.items;
    const paymentMethod = req.body.paymentMethod;
    const addressId = req.body.addressId;
    const paymentScreenshot = req.file;

    const items = bodyItems;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty." });
    }

    if (paymentMethod === "Online" && !paymentScreenshot) {
      return res.status(400).json({ message: "Payment screenshot is required for online payment." });
    }

    await connection.beginTransaction();

    const foodIds = items.map((item) => item.foodItemId);
    const [foodRows] = await connection.query(
      `SELECT id, price FROM food_items WHERE id IN (${foodIds.map(() => "?").join(",")})`,
      foodIds
    );

    const priceMap = new Map(foodRows.map((row) => [row.id, Number(row.price)]));
    let totalAmount = 0;

    items.forEach((item) => {
      const unitPrice = priceMap.get(item.foodItemId) || 0;
      totalAmount += unitPrice * item.quantity;
    });

    const [orderResult] = await connection.query(
      `INSERT INTO orders (
        user_id,
        address_id,
        payment_method,
        payment_status,
        payment_screenshot,
        payment_screenshot_mime,
        total_amount,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Placed')`,
      [
        req.user.id,
        addressId || null,
        paymentMethod,
        paymentMethod === "COD" ? "Pending" : "Paid",
        paymentScreenshot ? paymentScreenshot.buffer : null,
        paymentScreenshot ? paymentScreenshot.mimetype : null,
        totalAmount
      ]
    );

    const orderId = orderResult.insertId;

    for (const item of items) {
      const unitPrice = priceMap.get(item.foodItemId) || 0;
      await connection.query(
        `INSERT INTO order_items (order_id, food_item_id, quantity, unit_price)
        VALUES (?, ?, ?, ?)`,
        [orderId, item.foodItemId, item.quantity, unitPrice]
      );
    }

    await connection.commit();

    return res.status(201).json({
      message: "Order placed successfully.",
      orderId,
      totalAmount
    });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ message: "Checkout failed.", error: error.message });
  } finally {
    connection.release();
  }
});

router.get("/my-orders", authenticate, async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT id, total_amount, payment_method, payment_status, status, created_at
      FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC`,
      [req.user.id]
    );

    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch order history.", error: error.message });
  }
});

router.get("/:id", authenticate, async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT id, user_id, total_amount, payment_method, payment_status, status, created_at
      FROM orders WHERE id = ?`,
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    if (orders[0].user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized." });
    }

    const [items] = await pool.query(
      `SELECT oi.id, oi.quantity, oi.unit_price, f.name, f.image_url, f.calories
      FROM order_items oi
      JOIN food_items f ON f.id = oi.food_item_id
      WHERE oi.order_id = ?`,
      [req.params.id]
    );

    return res.json({ ...orders[0], items });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch order details.", error: error.message });
  }
});

module.exports = router;

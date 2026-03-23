const express = require("express");
const pool = require("../config/db");
const { buildRecommendationFilters } = require("../utils/recommendation");

const router = express.Router();

router.get("/categories", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, name FROM categories ORDER BY name");
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch categories.", error: error.message });
  }
});

router.get("/top-rated", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT f.*, c.name AS category_name,
        IFNULL(AVG(r.rating), 0) AS avg_rating,
        COUNT(r.id) AS review_count
      FROM food_items f
      JOIN categories c ON f.category_id = c.id
      LEFT JOIN reviews r ON r.food_item_id = f.id
      GROUP BY f.id, c.name
      ORDER BY avg_rating DESC, review_count DESC
      LIMIT 8`
    );
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch top-rated items.", error: error.message });
  }
});

router.get("/recommendations", async (req, res) => {
  try {
    const { mood, diet, time } = req.query;
    const filters = buildRecommendationFilters({ mood, diet, time });

    let query = `SELECT f.*, c.name AS category_name,
      IFNULL(AVG(r.rating), 0) AS avg_rating
      FROM food_items f
      JOIN categories c ON f.category_id = c.id
      LEFT JOIN reviews r ON r.food_item_id = f.id
      WHERE 1=1`;

    const params = [];

    if (filters.categories.length > 0) {
      query += ` AND c.name IN (${filters.categories.map(() => "?").join(",")})`;
      params.push(...filters.categories);
    }

    if (filters.diet) {
      query += " AND f.diet_type = ?";
      params.push(filters.diet);
    }

    query += " GROUP BY f.id, c.name ORDER BY avg_rating DESC LIMIT 12";

    const [rows] = await pool.query(query, params);
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch recommendations.", error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, minRating, diet } = req.query;

    let query = `SELECT f.*, c.name AS category_name,
      IFNULL(AVG(r.rating), 0) AS avg_rating,
      COUNT(r.id) AS review_count
      FROM food_items f
      JOIN categories c ON f.category_id = c.id
      LEFT JOIN reviews r ON r.food_item_id = f.id
      WHERE 1=1`;

    const params = [];

    if (category) {
      query += " AND c.name = ?";
      params.push(category);
    }

    if (search) {
      query += " AND (f.name LIKE ? OR f.description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    if (diet) {
      query += " AND f.diet_type = ?";
      params.push(diet);
    }

    if (minPrice) {
      query += " AND f.price >= ?";
      params.push(Number(minPrice));
    }

    if (maxPrice) {
      query += " AND f.price <= ?";
      params.push(Number(maxPrice));
    }

    query += " GROUP BY f.id, c.name";

    if (minRating) {
      query += " HAVING IFNULL(AVG(r.rating), 0) >= ?";
      params.push(Number(minRating));
    }

    query += " ORDER BY f.id DESC";

    const [rows] = await pool.query(query, params);
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch menu.", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT f.*, c.name AS category_name,
        IFNULL(AVG(r.rating), 0) AS avg_rating,
        COUNT(r.id) AS review_count
      FROM food_items f
      JOIN categories c ON f.category_id = c.id
      LEFT JOIN reviews r ON r.food_item_id = f.id
      WHERE f.id = ?
      GROUP BY f.id, c.name`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Food item not found." });
    }

    return res.json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch food details.", error: error.message });
  }
});

module.exports = router;

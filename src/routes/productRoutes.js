import express from "express";
import pool from "../config/db.js";
import { createProduct } from "../controllers/productController.js";

const router = express.Router();

// Create a new product
router.post("/", createProduct);

// Get distinct product categories
router.get("/categories", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT category
       FROM products
       WHERE category IS NOT NULL
         AND TRIM(category) <> ''
       ORDER BY category ASC`,
    );

    res.json({
      success: true,
      categories: result.rows.map((row) => row.category),
    });
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));

    const search = (req.query.search || "").trim();
    const category = (req.query.category || "").trim();

    const offset = (page - 1) * limit;
    const searchValue = `%${search}%`;

    const productsQuery = pool.query(
      `SELECT id, sku, name, category, price, quantity
       FROM products
       WHERE (
         $1 = ''
         OR name ILIKE $2
         OR sku ILIKE $2
       )
       AND (
         $3 = ''
         OR category = $3
       )
       ORDER BY created_at DESC, id DESC
       LIMIT $4 OFFSET $5`,
      [search, searchValue, category, limit, offset],
    );

    const countQuery = pool.query(
      `SELECT COUNT(*) AS total
       FROM products
       WHERE (
         $1 = ''
         OR name ILIKE $2
         OR sku ILIKE $2
       )
       AND (
         $3 = ''
         OR category = $3
       )`,
      [search, searchValue, category],
    );

    const [productsResult, countResult] = await Promise.all([
      productsQuery,
      countQuery,
    ]);

    const totalProducts = Number(countResult.rows[0].total);
    const totalPages = Math.ceil(totalProducts / limit);

    res.json({
      success: true,
      products: productsResult.rows,
      pagination: {
        currentPage: page,
        limit,
        totalProducts,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;

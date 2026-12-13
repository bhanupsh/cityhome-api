import pool from "../config/db.js";

export async function createProduct(req, res, next) {
  try {
    const { sku, name, category, price, quantity } = req.body;

    // Basic validation
    if (!sku || !name || price === undefined || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "SKU, name, price and quantity are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO products
        (sku, name, category, price, quantity)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, sku, name, category, price, quantity`,
      [sku.trim(), name.trim(), category || null, price, quantity],
    );

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "SKU already exists",
      });
    }

    next(error);
  }
}

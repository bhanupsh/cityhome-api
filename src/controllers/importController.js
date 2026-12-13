import csv from "csv-parser";
import { Readable } from "stream";
import pool from "../config/db.js";

const BATCH_SIZE = 500;

const requiredColumns = [
  "sku",
  "product_name",
  "category",
  "cost",
  "price",
  "stock",
  "rating",
  "discontinued",
];

const importProducts = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a CSV file",
      });
    }

    const products = [];

    await new Promise((resolve, reject) => {
      Readable.from(req.file.buffer)
        .pipe(csv())
        .on("headers", (headers) => {
          const missing = requiredColumns.filter(
            (column) => !headers.includes(column),
          );

          if (missing.length) {
            reject(new Error(`Missing CSV columns: ${missing.join(", ")}`));
          }
        })
        .on("data", (row) => products.push(row))
        .on("end", resolve)
        .on("error", reject);
    });

    let inserted = 0;
    let duplicates = 0;

    for (let i = 0; i < products.length; i += BATCH_SIZE) {
      const batch = products.slice(i, i + BATCH_SIZE);

      const values = [];
      const placeholders = [];

      batch.forEach((product, index) => {
        const offset = index * 8;

        placeholders.push(
          `($${offset + 1}, $${offset + 2}, $${offset + 3},
            $${offset + 4}, $${offset + 5}, $${offset + 6},
            $${offset + 7}, $${offset + 8})`,
        );

        values.push(
          product.sku,
          product.product_name,
          product.category,
          Number(product.cost),
          Number(product.price),
          Number(product.stock),
          Number(product.rating),
          product.discontinued.trim().toLowerCase() === "true",
        );
      });

      const result = await pool.query(
        `INSERT INTO products
          (sku, name, category, cost, price, quantity, rating, discontinued)
         VALUES ${placeholders.join(", ")}
         ON CONFLICT (sku) DO NOTHING`,
        values,
      );

      inserted += result.rowCount;
      duplicates += batch.length - result.rowCount;
    }

    res.status(200).json({
      success: true,
      message: "Product import completed",
      totalRecords: products.length,
      inserted,
      duplicatesSkipped: duplicates,
    });
  } catch (error) {
    next(error);
  }
};

export default importProducts;

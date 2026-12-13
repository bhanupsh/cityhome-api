import fs from "fs";
import csv from "csv-parser";
import pool from "../src/config/db.js";

const CSV_FILE = "./data/products.csv";
const BATCH_SIZE = 500;

const importProducts = async () => {
  const products = [];

  try {
    // Read CSV
    await new Promise((resolve, reject) => {
      fs.createReadStream(CSV_FILE)
        .pipe(csv())
        .on("data", (row) => products.push(row))
        .on("end", resolve)
        .on("error", reject);
    });

    console.log(`Total CSV records: ${products.length}`);

    let inserted = 0;
    let duplicates = 0;

    // Insert in batches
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
          product.discontinued?.toLowerCase() === "true",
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

      console.log(
        `Processed ${Math.min(i + BATCH_SIZE, products.length)}/${products.length}`,
      );
    }

    console.log("--------------------------------");
    console.log("Import completed!");
    console.log(`Inserted: ${inserted}`);
    console.log(`Duplicates skipped: ${duplicates}`);
    console.log("--------------------------------");
  } catch (error) {
    console.error("Import failed:", error.message);
  } finally {
    await pool.end();
  }
};

importProducts();

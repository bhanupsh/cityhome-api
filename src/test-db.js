import pool from "./config/db.js";

const testConnection = async () => {
  try {
    const { rows } = await pool.query(`
      SELECT
        NOW() AS current_time,
        current_database() AS database
    `);

    console.log("PostgreSQL connected successfully!");
    console.log(rows[0]);
  } catch (error) {
    console.error("Database connection failed:", error.message);
  } finally {
    await pool.end();
  }
};

testConnection();

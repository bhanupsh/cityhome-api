import express from "express";
import cors from "cors";
import "dotenv/config";

import pool from "./config/db.js";
import productRoutes from "./routes/productRoutes.js";
import errorHandler from "./middleware/errorHandler.js";
import importRoutes from "./routes/importRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "CityHome API is running!",
    status: "success",
  });
});

// Health check
app.get("/api/health", async (req, res, next) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      service: "CityHome Backend",
      database: "connected",
      status: "healthy",
    });
  } catch (error) {
    console.error("Health check failed:", error.message);
    next(error);
  }
});

app.use("/api/products", productRoutes);
app.use("/api/import", importRoutes);

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CityHome API running on port ${PORT}`);
});

// Graceful shutdown
const shutdown = async () => {
  console.log("Shutting down CityHome API...");

  await pool.end();

  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

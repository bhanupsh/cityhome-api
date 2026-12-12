const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "CityHome API is running!",
    status: "success",
  });
});

// API health check
app.get("/api/health", (req, res) => {
  res.json({
    service: "CityHome Backend",
    status: "healthy",
  });
});

// Sample products
app.get("/api/products", (req, res) => {
  res.json([
    {
      id: 1,
      name: "Office Chair",
      category: "Furniture",
      price: 5000,
    },
    {
      id: 2,
      name: "Wooden Table",
      category: "Furniture",
      price: 12000,
    },
    {
      id: 3,
      name: "LED Lamp",
      category: "Lighting",
      price: 1500,
    },
  ]);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CityHome API running on port ${PORT}`);
});

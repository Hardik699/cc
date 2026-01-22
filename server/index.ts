import "dotenv/config";
import express from "express";
import cors from "cors";
import { initializeDatabase } from "./db";
import { handleCheckDatabaseStatus, handleGetCategories, handleCreateCategory } from "./routes/categories";
import { handleGetAllItems, handleCreateItem, handleUpdateItem } from "./routes/items";
import { handleUploadSales, handleGetSalesReport } from "./routes/sales";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

export async function createServer() {
  const app = express();

  // Middleware
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Debug middleware
  app.use((req, _res, next) => {
    console.log(`📍 ${req.method} ${req.path}`);
    next();
  });

  // Initialize database on startup
  const { db, error } = await initializeDatabase();
  
  if (error) {
    console.error("❌ Database initialization failed:", error.message);
  } else {
    console.log("✅ Database initialized successfully");
  }

  // Database status endpoint
  app.get("/api/db-status", handleCheckDatabaseStatus);

  // Category endpoints
  app.get("/api/categories", handleGetCategories);
  app.post("/api/categories", handleCreateCategory);

  // Item endpoints
  app.get("/api/items", handleGetAllItems);
  app.post("/api/items", handleCreateItem);
  app.put("/api/items/:itemId", handleUpdateItem);

  // Sales endpoints
  app.post("/api/sales/upload", upload.single("file"), handleUploadSales);
  app.get("/api/sales/report", handleGetSalesReport);

  // Demo endpoint
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  return app;
}

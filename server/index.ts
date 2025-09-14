import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Add other backend routes as needed
  app.get("/api/test", (_req, res) => {
    res.json({ message: "Backend is running!", timestamp: new Date().toISOString() });
  });

  // Note: Backend routes are not integrated due to CommonJS/ES module compatibility issues
  // The backend server should be running separately on port 3001
  // Frontend requests to /api/* are proxied to http://localhost:3001
  console.log("ℹ️ Backend routes should be running on port 3001");

  return app;
}

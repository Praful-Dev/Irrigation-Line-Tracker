import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-a468a1f4/health", (c) => {
  return c.json({ status: "ok" });
});

// Get irrigation data
app.get("/make-server-a468a1f4/irrigation-data", async (c) => {
  try {
    const data = await kv.get("irrigation-data");
    if (!data) {
      // Return default data if none exists
      const defaultData = [
        { id: 1, name: 'Plot 1', lineCount: 30, stoppedLines: [], ghostLines: [] },
        { id: 2, name: 'Plot 2', lineCount: 30, stoppedLines: [], ghostLines: [] },
        { id: 3, name: 'Plot 3', lineCount: 30, stoppedLines: [], ghostLines: [] },
        { id: 4, name: 'Plot 4', lineCount: 30, stoppedLines: [], ghostLines: [] }
      ];
      return c.json(defaultData);
    }
    return c.json(data);
  } catch (error) {
    console.log("Error getting irrigation data:", error);
    return c.json({ error: "Failed to get irrigation data" }, 500);
  }
});

// Update irrigation data
app.post("/make-server-a468a1f4/irrigation-data", async (c) => {
  try {
    const body = await c.req.json();
    await kv.set("irrigation-data", body);
    return c.json({ success: true });
  } catch (error) {
    console.log("Error updating irrigation data:", error);
    return c.json({ error: "Failed to update irrigation data" }, 500);
  }
});

Deno.serve(app.fetch);
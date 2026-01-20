import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import type { Env } from "./types";
import { feedbackRoutes } from "./routes/feedback";
import { insightsRoutes } from "./routes/insights";
import { searchRoutes } from "./routes/search";
import { analysisRoutes } from "./routes/analysis";

// Create Hono app with typed environment
const app = new Hono<{ Bindings: Env }>();

// Middleware
app.use("*", logger());
app.use(
  "/api/*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  }),
);

// Health check
app.get("/api/health", (c) => {
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    environment: c.env.ENVIRONMENT,
  });
});

// Mount route groups
app.route("/api/feedback", feedbackRoutes);
app.route("/api/insights", insightsRoutes);
app.route("/api/search", searchRoutes);
app.route("/api/analyze", analysisRoutes);

// 404 handler for API routes
app.notFound((c) => {
  if (c.req.path.startsWith("/api")) {
    return c.json({ error: "Not found", code: "NOT_FOUND" }, 404);
  }
  // Let static assets handle non-API routes
  return c.text("Not found", 404);
});

// Error handler
app.onError((err, c) => {
  console.error("Error:", err);
  return c.json(
    {
      error: err.message || "Internal server error",
      code: "INTERNAL_ERROR",
    },
    500,
  );
});

export default app;

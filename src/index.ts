import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import type { Env } from "./types";
import { feedbackRoutes } from "./routes/feedback";
import { insightsRoutes } from "./routes/insights";
import { searchRoutes } from "./routes/search";
import { analysisRoutes } from "./routes/analysis";
import { featureSpecsRoutes } from "./routes/feature-specs";
import { aiValidatorRoutes } from "./routes/ai-validator";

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
app.route("/api/feature-specs", featureSpecsRoutes);
app.route("/api/ai", aiValidatorRoutes);

// SPA fallback - serve index.html for all non-API routes
// This allows client-side routing to work when refreshing pages
app.get("*", async (c) => {
  // If it's an API route, let the notFound handler deal with it
  if (c.req.path.startsWith("/api")) {
    return c.notFound();
  }

  // For all other routes, serve index.html to enable SPA routing
  return c.html(
    await fetch(new URL("/index.html", c.req.url).toString()).then((r) =>
      r.text(),
    ),
  );
});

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

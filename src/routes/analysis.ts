import { Hono } from "hono";
import type { Env, AnalysisResult, SentimentType, UrgencyType } from "../types";

export const analysisRoutes = new Hono<{ Bindings: Env }>();

// NOTE: Specific routes (/batch, /stats) must be defined BEFORE parameterized routes (/:id)
// to prevent the wildcard from matching "batch" or "stats" as an ID

// POST /api/analyze/batch - Analyze all unprocessed feedback
analysisRoutes.post("/batch", async (c) => {
  const { limit = "10" } = c.req.query();
  const maxItems = Math.min(parseInt(limit), 50); // Cap at 50 to avoid timeout

  // Get unanalyzed feedback
  const unanalyzed = await c.env.DB.prepare(
    `
    SELECT id, content FROM feedback 
    WHERE analyzed_at IS NULL 
    ORDER BY created_at DESC 
    LIMIT ?
  `,
  )
    .bind(maxItems)
    .all();

  if (unanalyzed.results.length === 0) {
    return c.json({
      message: "No unanalyzed feedback found",
      processed: 0,
      failed: 0,
    });
  }

  let processed = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const feedback of unanalyzed.results as {
    id: string;
    content: string;
  }[]) {
    try {
      const analysis = await analyzeFeedback(c.env, feedback.content);

      // Update feedback
      await c.env.DB.prepare(
        `
        UPDATE feedback SET
          sentiment = ?,
          sentiment_score = ?,
          urgency = ?,
          urgency_score = ?,
          summary = ?,
          analyzed_at = datetime('now')
        WHERE id = ?
      `,
      )
        .bind(
          analysis.sentiment,
          analysis.sentiment_score,
          analysis.urgency,
          analysis.urgency_score,
          analysis.summary,
          feedback.id,
        )
        .run();

      // Link themes
      for (const themeName of analysis.themes) {
        const themeId = themeName.toLowerCase().replace(/\s+/g, "-");

        await c.env.DB.prepare(
          `
          INSERT OR IGNORE INTO themes (id, name) VALUES (?, ?)
        `,
        )
          .bind(themeId, themeName)
          .run();

        await c.env.DB.prepare(
          `
          INSERT OR REPLACE INTO feedback_themes (feedback_id, theme_id, confidence)
          VALUES (?, ?, 0.8)
        `,
        )
          .bind(feedback.id, themeId)
          .run();
      }

      // Store embedding
      try {
        const embeddingResult = await c.env.AI.run(
          "@cf/baai/bge-base-en-v1.5",
          {
            text: feedback.content,
          },
        );

        if (
          embeddingResult &&
          "data" in embeddingResult &&
          embeddingResult.data?.[0]
        ) {
          await c.env.VECTORIZE.upsert([
            {
              id: feedback.id,
              values: embeddingResult.data[0],
              metadata: {
                sentiment: analysis.sentiment,
                urgency: analysis.urgency,
              },
            },
          ]);
        }
      } catch (e) {
        console.error(`Embedding failed for ${feedback.id}:`, e);
      }

      processed++;
    } catch (e) {
      failed++;
      errors.push(
        `${feedback.id}: ${e instanceof Error ? e.message : "Unknown error"}`,
      );
    }
  }

  return c.json({
    message: "Batch analysis complete",
    processed,
    failed,
    errors: errors.slice(0, 5), // Return first 5 errors only
  });
});

// GET /api/analyze/stats - Get analysis statistics
analysisRoutes.get("/stats", async (c) => {
  const total = await c.env.DB.prepare(
    `
    SELECT COUNT(*) as count FROM feedback
  `,
  ).first<{ count: number }>();

  const analyzed = await c.env.DB.prepare(
    `
    SELECT COUNT(*) as count FROM feedback WHERE analyzed_at IS NOT NULL
  `,
  ).first<{ count: number }>();

  const pending = await c.env.DB.prepare(
    `
    SELECT COUNT(*) as count FROM feedback WHERE analyzed_at IS NULL
  `,
  ).first<{ count: number }>();

  return c.json({
    total: total?.count || 0,
    analyzed: analyzed?.count || 0,
    pending: pending?.count || 0,
    completion_rate: total?.count
      ? Math.round(((analyzed?.count || 0) / total.count) * 100)
      : 0,
  });
});

// POST /api/analyze/:id - Analyze a single feedback item
// NOTE: This parameterized route MUST come after /batch and /stats
analysisRoutes.post("/:id", async (c) => {
  const id = c.req.param("id");

  // Get the feedback content
  const feedback = await c.env.DB.prepare(
    `
    SELECT id, content FROM feedback WHERE id = ?
  `,
  )
    .bind(id)
    .first<{ id: string; content: string }>();

  if (!feedback) {
    return c.json({ error: "Feedback not found", code: "NOT_FOUND" }, 404);
  }

  try {
    const analysis = await analyzeFeedback(c.env, feedback.content);

    // Update feedback with analysis results
    await c.env.DB.prepare(
      `
      UPDATE feedback SET
        sentiment = ?,
        sentiment_score = ?,
        urgency = ?,
        urgency_score = ?,
        summary = ?,
        analyzed_at = datetime('now')
      WHERE id = ?
    `,
    )
      .bind(
        analysis.sentiment,
        analysis.sentiment_score,
        analysis.urgency,
        analysis.urgency_score,
        analysis.summary,
        id,
      )
      .run();

    // Link themes to feedback
    for (const themeName of analysis.themes) {
      // Get or create theme
      const themeId = themeName.toLowerCase().replace(/\s+/g, "-");

      await c.env.DB.prepare(
        `
        INSERT OR IGNORE INTO themes (id, name) VALUES (?, ?)
      `,
      )
        .bind(themeId, themeName)
        .run();

      await c.env.DB.prepare(
        `
        INSERT OR REPLACE INTO feedback_themes (feedback_id, theme_id, confidence)
        VALUES (?, ?, 0.8)
      `,
      )
        .bind(id, themeId)
        .run();
    }

    // Generate embedding and store in Vectorize
    try {
      const embeddingResult = await c.env.AI.run("@cf/baai/bge-base-en-v1.5", {
        text: feedback.content,
      });

      if (
        embeddingResult &&
        "data" in embeddingResult &&
        embeddingResult.data?.[0]
      ) {
        await c.env.VECTORIZE.upsert([
          {
            id: feedback.id,
            values: embeddingResult.data[0],
            metadata: {
              sentiment: analysis.sentiment,
              urgency: analysis.urgency,
            },
          },
        ]);
      }
    } catch (e) {
      console.error("Failed to store embedding:", e);
    }

    return c.json({
      id,
      analysis,
      message: "Analysis complete",
    });
  } catch (e) {
    console.error("Analysis failed:", e);
    return c.json(
      {
        error: "Analysis failed",
        code: "ANALYSIS_ERROR",
        details: e instanceof Error ? e.message : "Unknown error",
      },
      500,
    );
  }
});

// Core analysis function using Workers AI
async function analyzeFeedback(
  env: Env,
  content: string,
): Promise<AnalysisResult> {
  // Truncate very long content
  const truncatedContent =
    content.length > 2000 ? content.substring(0, 2000) + "..." : content;

  const prompt = `Analyze the following customer feedback for a product called NotebookLM (an AI-powered research and note-taking tool). 

Feedback: "${truncatedContent}"

Provide your analysis in the following JSON format only (no other text):
{
  "sentiment": "positive" | "negative" | "neutral" | "mixed",
  "sentiment_score": <number from -1.0 to 1.0>,
  "urgency": "critical" | "high" | "medium" | "low",
  "urgency_score": <number from 0.0 to 1.0>,
  "summary": "<one sentence summary of the feedback>",
  "themes": ["<theme1>", "<theme2>"]
}

Guidelines:
- sentiment_score: -1.0 is very negative, 0 is neutral, 1.0 is very positive
- urgency: "critical" for bugs/crashes/data loss, "high" for major issues affecting work, "medium" for feature requests and improvements, "low" for nice-to-haves and praise
- themes: 1-3 relevant themes like "audio-overview", "export-features", "mobile-app", "accuracy", "collaboration", "performance", "ui-ux", "security", "pricing"

JSON response:`;

  const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    prompt,
    max_tokens: 300,
  });

  if (!result || typeof result !== "object" || !("response" in result)) {
    throw new Error("Invalid AI response");
  }

  const responseText = (result as { response: string }).response;

  // Extract JSON from response
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    // Fallback to default analysis if JSON parsing fails
    return getDefaultAnalysis(content);
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]);

    // Validate and sanitize the response
    const validSentiments: SentimentType[] = [
      "positive",
      "negative",
      "neutral",
      "mixed",
    ];
    const validUrgencies: UrgencyType[] = ["critical", "high", "medium", "low"];

    return {
      sentiment: validSentiments.includes(parsed.sentiment)
        ? parsed.sentiment
        : "neutral",
      sentiment_score:
        typeof parsed.sentiment_score === "number"
          ? Math.max(-1, Math.min(1, parsed.sentiment_score))
          : 0,
      urgency: validUrgencies.includes(parsed.urgency)
        ? parsed.urgency
        : "medium",
      urgency_score:
        typeof parsed.urgency_score === "number"
          ? Math.max(0, Math.min(1, parsed.urgency_score))
          : 0.5,
      summary:
        typeof parsed.summary === "string"
          ? parsed.summary.substring(0, 200)
          : "Feedback received",
      themes: Array.isArray(parsed.themes)
        ? parsed.themes.slice(0, 3).map((t: any) => String(t).toLowerCase())
        : ["general"],
    };
  } catch (e) {
    console.error("JSON parse error:", e);
    return getDefaultAnalysis(content);
  }
}

// Fallback analysis using simple heuristics
function getDefaultAnalysis(content: string): AnalysisResult {
  const lowerContent = content.toLowerCase();

  // Simple sentiment detection
  const positiveWords = [
    "love",
    "great",
    "amazing",
    "awesome",
    "excellent",
    "fantastic",
    "perfect",
    "best",
  ];
  const negativeWords = [
    "hate",
    "terrible",
    "awful",
    "broken",
    "crash",
    "bug",
    "frustrating",
    "disappointed",
    "worst",
  ];

  const positiveCount = positiveWords.filter((w) =>
    lowerContent.includes(w),
  ).length;
  const negativeCount = negativeWords.filter((w) =>
    lowerContent.includes(w),
  ).length;

  let sentiment: SentimentType = "neutral";
  let sentimentScore = 0;

  if (positiveCount > negativeCount) {
    sentiment = "positive";
    sentimentScore = Math.min(1, 0.5 + positiveCount * 0.1);
  } else if (negativeCount > positiveCount) {
    sentiment = "negative";
    sentimentScore = Math.max(-1, -0.5 - negativeCount * 0.1);
  }

  // Simple urgency detection
  const criticalWords = [
    "crash",
    "data loss",
    "urgent",
    "asap",
    "broken",
    "cannot access",
  ];
  const highWords = ["bug", "error", "issue", "problem", "not working"];

  let urgency: UrgencyType = "medium";
  let urgencyScore = 0.5;

  if (criticalWords.some((w) => lowerContent.includes(w))) {
    urgency = "critical";
    urgencyScore = 0.9;
  } else if (highWords.some((w) => lowerContent.includes(w))) {
    urgency = "high";
    urgencyScore = 0.7;
  }

  // Simple theme detection
  const themes: string[] = [];
  if (lowerContent.includes("audio") || lowerContent.includes("podcast"))
    themes.push("audio-overview");
  if (lowerContent.includes("export") || lowerContent.includes("pdf"))
    themes.push("export-features");
  if (lowerContent.includes("mobile") || lowerContent.includes("app"))
    themes.push("mobile-app");
  if (lowerContent.includes("dark mode")) themes.push("ui-accessibility");
  if (lowerContent.includes("share") || lowerContent.includes("collaborat"))
    themes.push("collaboration");

  if (themes.length === 0) themes.push("general");

  return {
    sentiment,
    sentiment_score: sentimentScore,
    urgency,
    urgency_score: urgencyScore,
    summary: content.substring(0, 100) + (content.length > 100 ? "..." : ""),
    themes: themes.slice(0, 3),
  };
}

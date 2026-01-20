import { Hono } from "hono";
import type {
  Env,
  InsightsSummary,
  ThemeStats,
  SentimentTrendPoint,
  SourceDistribution,
} from "../types";

export const insightsRoutes = new Hono<{ Bindings: Env }>();

// GET /api/insights/summary - Get AI-generated summary and stats
insightsRoutes.get("/summary", async (c) => {
  const { start_date, end_date, days = "7" } = c.req.query();

  // Calculate date range
  const endDate = end_date || new Date().toISOString().split("T")[0];
  const startDate =
    start_date ||
    new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

  // Get total feedback count
  const totalResult = await c.env.DB.prepare(
    `
    SELECT COUNT(*) as total FROM feedback 
    WHERE date(created_at) >= date(?) AND date(created_at) <= date(?)
  `,
  )
    .bind(startDate, endDate)
    .first<{ total: number }>();

  // Get analyzed count
  const analyzedResult = await c.env.DB.prepare(
    `
    SELECT COUNT(*) as total FROM feedback 
    WHERE date(created_at) >= date(?) AND date(created_at) <= date(?)
    AND analyzed_at IS NOT NULL
  `,
  )
    .bind(startDate, endDate)
    .first<{ total: number }>();

  // Get sentiment breakdown
  const sentimentResult = await c.env.DB.prepare(
    `
    SELECT sentiment, COUNT(*) as count 
    FROM feedback 
    WHERE date(created_at) >= date(?) AND date(created_at) <= date(?)
    AND sentiment IS NOT NULL
    GROUP BY sentiment
  `,
  )
    .bind(startDate, endDate)
    .all();

  const sentimentBreakdown = {
    positive: 0,
    negative: 0,
    neutral: 0,
    mixed: 0,
  };
  for (const row of sentimentResult.results as any[]) {
    if (row.sentiment in sentimentBreakdown) {
      sentimentBreakdown[row.sentiment as keyof typeof sentimentBreakdown] =
        row.count;
    }
  }

  // Get urgency breakdown
  const urgencyResult = await c.env.DB.prepare(
    `
    SELECT urgency, COUNT(*) as count 
    FROM feedback 
    WHERE date(created_at) >= date(?) AND date(created_at) <= date(?)
    AND urgency IS NOT NULL
    GROUP BY urgency
  `,
  )
    .bind(startDate, endDate)
    .all();

  const urgencyBreakdown = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  for (const row of urgencyResult.results as any[]) {
    if (row.urgency in urgencyBreakdown) {
      urgencyBreakdown[row.urgency as keyof typeof urgencyBreakdown] =
        row.count;
    }
  }

  // Get top themes
  const themesResult = await c.env.DB.prepare(
    `
    SELECT 
      t.id,
      t.name,
      t.color,
      COUNT(ft.feedback_id) as count,
      AVG(f.sentiment_score) as avg_sentiment
    FROM themes t
    JOIN feedback_themes ft ON t.id = ft.theme_id
    JOIN feedback f ON ft.feedback_id = f.id
    WHERE date(f.created_at) >= date(?) AND date(f.created_at) <= date(?)
    GROUP BY t.id
    ORDER BY count DESC
    LIMIT 10
  `,
  )
    .bind(startDate, endDate)
    .all();

  // Get recent highlights (most recent with analysis)
  const highlightsResult = await c.env.DB.prepare(
    `
    SELECT 
      f.*,
      s.name as source_name,
      s.icon as source_icon,
      s.color as source_color
    FROM feedback f
    LEFT JOIN sources s ON f.source_id = s.id
    WHERE date(f.created_at) >= date(?) AND date(f.created_at) <= date(?)
    AND f.analyzed_at IS NOT NULL
    ORDER BY 
      CASE f.urgency 
        WHEN 'critical' THEN 1 
        WHEN 'high' THEN 2 
        WHEN 'medium' THEN 3 
        ELSE 4 
      END,
      f.created_at DESC
    LIMIT 5
  `,
  )
    .bind(startDate, endDate)
    .all();

  // Generate AI summary if we have analyzed feedback
  let aiSummary = "No analyzed feedback available for this period.";

  if (analyzedResult && analyzedResult.total > 0) {
    try {
      // Get sample of feedback for summary
      const sampleFeedback = await c.env.DB.prepare(
        `
        SELECT content, sentiment, urgency, summary 
        FROM feedback 
        WHERE date(created_at) >= date(?) AND date(created_at) <= date(?)
        AND analyzed_at IS NOT NULL
        ORDER BY created_at DESC
        LIMIT 15
      `,
      )
        .bind(startDate, endDate)
        .all();

      const feedbackSummaries = sampleFeedback.results
        .map(
          (f: any) =>
            `[${f.sentiment}/${f.urgency}] ${f.summary || f.content.substring(0, 100)}`,
        )
        .join("\n");

      const prompt = `You are a product analyst. Based on the following customer feedback summaries for a product called NotebookLM (an AI-powered research and note-taking tool), provide a concise 2-3 sentence executive summary highlighting the key themes, overall sentiment, and any urgent issues that need attention.

Feedback (${analyzedResult.total} total items, sample of ${sampleFeedback.results.length}):
${feedbackSummaries}

Stats:
- Positive: ${sentimentBreakdown.positive}, Negative: ${sentimentBreakdown.negative}, Neutral: ${sentimentBreakdown.neutral}
- Critical urgency: ${urgencyBreakdown.critical}, High: ${urgencyBreakdown.high}

Provide a brief, actionable summary:`;

      const aiResult = await c.env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
        prompt,
        max_tokens: 200,
      });

      if (aiResult && typeof aiResult === "object" && "response" in aiResult) {
        aiSummary = (aiResult as { response: string }).response;
      }
    } catch (e) {
      console.error("AI summary generation failed:", e);
      aiSummary = `Received ${totalResult?.total || 0} feedback items. ${sentimentBreakdown.positive} positive, ${sentimentBreakdown.negative} negative. ${urgencyBreakdown.critical + urgencyBreakdown.high} items require attention.`;
    }
  }

  // Check cache for summary
  const cacheKey = `summary:${startDate}:${endDate}`;

  const summary: InsightsSummary = {
    period: { start: startDate, end: endDate },
    total_feedback: totalResult?.total || 0,
    analyzed_feedback: analyzedResult?.total || 0,
    sentiment_breakdown: sentimentBreakdown,
    urgency_breakdown: urgencyBreakdown,
    top_themes: themesResult.results as ThemeStats[],
    ai_summary: aiSummary,
    recent_highlights: highlightsResult.results.map((row: any) => ({
      ...row,
      source: {
        id: row.source_id,
        name: row.source_name,
        icon: row.source_icon,
        color: row.source_color,
      },
    })),
  };

  return c.json(summary);
});

// GET /api/insights/themes - Get theme breakdown with drill-down stats
insightsRoutes.get("/themes", async (c) => {
  const { start_date, end_date, days = "30" } = c.req.query();

  const endDate = end_date || new Date().toISOString().split("T")[0];
  const startDate =
    start_date ||
    new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

  const result = await c.env.DB.prepare(
    `
    SELECT 
      t.id,
      t.name,
      t.description,
      t.color,
      COUNT(ft.feedback_id) as count,
      AVG(f.sentiment_score) as avg_sentiment,
      SUM(CASE WHEN f.urgency = 'critical' THEN 1 ELSE 0 END) as critical_count,
      SUM(CASE WHEN f.urgency = 'high' THEN 1 ELSE 0 END) as high_count,
      MIN(f.created_at) as first_seen,
      MAX(f.created_at) as last_seen
    FROM themes t
    LEFT JOIN feedback_themes ft ON t.id = ft.theme_id
    LEFT JOIN feedback f ON ft.feedback_id = f.id
    WHERE (date(f.created_at) >= date(?) AND date(f.created_at) <= date(?))
       OR f.id IS NULL
    GROUP BY t.id
    ORDER BY count DESC
  `,
  )
    .bind(startDate, endDate)
    .all();

  return c.json({
    period: { start: startDate, end: endDate },
    data: result.results,
  });
});

// GET /api/insights/priorities - Get prioritized feature requests
insightsRoutes.get("/priorities", async (c) => {
  // Calculate priority score based on:
  // - Number of mentions (from feedback with similar themes)
  // - Average sentiment (negative = more urgent)
  // - Recency (more recent = higher priority)

  const result = await c.env.DB.prepare(
    `
    SELECT 
      t.id,
      t.name,
      t.description,
      t.color,
      COUNT(ft.feedback_id) as mention_count,
      AVG(f.sentiment_score) as avg_sentiment,
      MAX(f.created_at) as last_mentioned,
      AVG(f.urgency_score) as avg_urgency,
      -- Priority formula: mentions * urgency * recency_factor
      (COUNT(ft.feedback_id) * 
       (1 - COALESCE(AVG(f.sentiment_score), 0)) * 
       (1 + COALESCE(AVG(f.urgency_score), 0.5))) as priority_score
    FROM themes t
    JOIN feedback_themes ft ON t.id = ft.theme_id
    JOIN feedback f ON ft.feedback_id = f.id
    WHERE f.analyzed_at IS NOT NULL
    GROUP BY t.id
    HAVING COUNT(ft.feedback_id) >= 2
    ORDER BY priority_score DESC
    LIMIT 20
  `,
  ).all();

  return c.json({ data: result.results });
});

// GET /api/insights/sentiment-trend - Sentiment over time
insightsRoutes.get("/sentiment-trend", async (c) => {
  const { days = "14" } = c.req.query();

  const result = await c.env.DB.prepare(
    `
    SELECT 
      date(created_at) as date,
      COUNT(*) as total,
      SUM(CASE WHEN sentiment = 'positive' THEN 1 ELSE 0 END) as positive,
      SUM(CASE WHEN sentiment = 'negative' THEN 1 ELSE 0 END) as negative,
      SUM(CASE WHEN sentiment = 'neutral' THEN 1 ELSE 0 END) as neutral,
      AVG(sentiment_score) as avg_score
    FROM feedback
    WHERE created_at >= datetime('now', '-' || ? || ' days')
    AND sentiment IS NOT NULL
    GROUP BY date(created_at)
    ORDER BY date ASC
  `,
  )
    .bind(days)
    .all();

  return c.json({ data: result.results as SentimentTrendPoint[] });
});

// GET /api/insights/sources - Breakdown by source
insightsRoutes.get("/sources", async (c) => {
  const result = await c.env.DB.prepare(
    `
    SELECT 
      s.id as source_id,
      s.name as source_name,
      s.icon as source_icon,
      s.color as source_color,
      COUNT(f.id) as count,
      AVG(f.sentiment_score) as avg_sentiment,
      SUM(CASE WHEN f.urgency IN ('critical', 'high') THEN 1 ELSE 0 END) as urgent_count
    FROM sources s
    LEFT JOIN feedback f ON s.id = f.source_id
    GROUP BY s.id
    ORDER BY count DESC
  `,
  ).all();

  return c.json({ data: result.results as SourceDistribution[] });
});

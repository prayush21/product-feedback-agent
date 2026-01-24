import { Hono } from "hono";
import type {
  Env,
  Feedback,
  FeedbackWithSource,
  Source,
  Theme,
  FeedbackFilters,
} from "../types";

export const feedbackRoutes = new Hono<{ Bindings: Env }>();

// GET /api/feedback - List feedback with filters
feedbackRoutes.get("/", async (c) => {
  const {
    source_id,
    sentiment,
    urgency,
    theme,
    start_date,
    end_date,
    analyzed,
    limit = "50",
    offset = "0",
  } = c.req.query();

  let query = `
    SELECT 
      f.*,
      s.id as source_id,
      s.name as source_name,
      s.icon as source_icon,
      s.color as source_color
    FROM feedback f
    LEFT JOIN sources s ON f.source_id = s.id
  `;
  const params: any[] = [];

  // Handle theme filtering with JOIN
  if (theme) {
    query += `
      INNER JOIN feedback_themes ft ON f.id = ft.feedback_id
      INNER JOIN themes t ON ft.theme_id = t.id
    `;
  }

  query += ` WHERE 1=1`;

  if (source_id) {
    query += ` AND f.source_id = ?`;
    params.push(source_id);
  }
  if (sentiment) {
    query += ` AND f.sentiment = ?`;
    params.push(sentiment);
  }
  if (urgency) {
    query += ` AND f.urgency = ?`;
    params.push(urgency);
  }
  if (theme) {
    query += ` AND t.name = ?`;
    params.push(theme);
  }
  if (start_date) {
    query += ` AND f.created_at >= ?`;
    params.push(start_date);
  }
  if (end_date) {
    query += ` AND f.created_at <= ?`;
    params.push(end_date);
  }
  if (analyzed === "true") {
    query += ` AND f.analyzed_at IS NOT NULL`;
  } else if (analyzed === "false") {
    query += ` AND f.analyzed_at IS NULL`;
  }

  // Sort by urgency (critical first), sentiment (negative first), then date
  query += ` ORDER BY 
    CASE f.urgency 
      WHEN 'critical' THEN 1 
      WHEN 'high' THEN 2 
      WHEN 'medium' THEN 3 
      WHEN 'low' THEN 4 
      ELSE 5 
    END,
    CASE f.sentiment 
      WHEN 'negative' THEN 1 
      WHEN 'mixed' THEN 2 
      WHEN 'neutral' THEN 3 
      WHEN 'positive' THEN 4 
      ELSE 5 
    END,
    f.created_at DESC 
    LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  const result = await c.env.DB.prepare(query)
    .bind(...params)
    .all();

  // Transform to FeedbackWithSource format and fetch themes for each
  const feedback = await Promise.all(
    result.results.map(async (row: any) => {
      // Get themes for this feedback item
      const themesResult = await c.env.DB.prepare(
        `SELECT t.name FROM themes t
         JOIN feedback_themes ft ON t.id = ft.theme_id
         WHERE ft.feedback_id = ?`,
      )
        .bind(row.id)
        .all();

      const themes = themesResult.results.map((t: any) => t.name);

      return {
        id: row.id,
        source_id: row.source_id,
        content: row.content,
        author_name: row.author_name,
        author_id: row.author_id,
        external_url: row.external_url,
        created_at: row.created_at,
        ingested_at: row.ingested_at,
        sentiment: row.sentiment,
        sentiment_score: row.sentiment_score,
        urgency: row.urgency,
        urgency_score: row.urgency_score,
        summary: row.summary,
        analyzed_at: row.analyzed_at,
        themes: themes,
        source: {
          id: row.source_id,
          name: row.source_name,
          icon: row.source_icon,
          color: row.source_color,
        },
      };
    }),
  );

  // Get total count
  let countQuery = `SELECT COUNT(*) as total FROM feedback f WHERE 1=1`;
  const countParams: any[] = [];

  if (source_id) {
    countQuery += ` AND f.source_id = ?`;
    countParams.push(source_id);
  }
  if (sentiment) {
    countQuery += ` AND f.sentiment = ?`;
    countParams.push(sentiment);
  }
  if (urgency) {
    countQuery += ` AND f.urgency = ?`;
    countParams.push(urgency);
  }

  const countResult = await c.env.DB.prepare(countQuery)
    .bind(...countParams)
    .first<{ total: number }>();

  return c.json({
    data: feedback,
    pagination: {
      total: countResult?.total || 0,
      limit: parseInt(limit),
      offset: parseInt(offset),
    },
  });
});

// GET /api/feedback/:id - Get single feedback with themes
feedbackRoutes.get("/:id", async (c) => {
  const id = c.req.param("id");

  const feedback = await c.env.DB.prepare(
    `
    SELECT 
      f.*,
      s.name as source_name,
      s.icon as source_icon,
      s.color as source_color
    FROM feedback f
    LEFT JOIN sources s ON f.source_id = s.id
    WHERE f.id = ?
  `,
  )
    .bind(id)
    .first();

  if (!feedback) {
    return c.json({ error: "Feedback not found", code: "NOT_FOUND" }, 404);
  }

  // Get associated themes
  const themes = await c.env.DB.prepare(
    `
    SELECT t.*, ft.confidence
    FROM themes t
    JOIN feedback_themes ft ON t.id = ft.theme_id
    WHERE ft.feedback_id = ?
  `,
  )
    .bind(id)
    .all();

  return c.json({
    ...feedback,
    source: {
      id: feedback.source_id,
      name: feedback.source_name,
      icon: feedback.source_icon,
      color: feedback.source_color,
    },
    themes: themes.results,
  });
});

// POST /api/feedback - Create new feedback
feedbackRoutes.post("/", async (c) => {
  const body = await c.req.json();
  const {
    source_id,
    content,
    author_name,
    author_id,
    external_url,
    created_at,
  } = body;

  if (!source_id || !content || !created_at) {
    return c.json(
      {
        error: "Missing required fields: source_id, content, created_at",
        code: "VALIDATION_ERROR",
      },
      400,
    );
  }

  const id = `fb_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  await c.env.DB.prepare(
    `
    INSERT INTO feedback (id, source_id, content, author_name, author_id, external_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `,
  )
    .bind(
      id,
      source_id,
      content,
      author_name || null,
      author_id || null,
      external_url || null,
      created_at,
    )
    .run();

  return c.json({ id, message: "Feedback created" }, 201);
});

// POST /api/feedback/bulk - Bulk import from mock data
feedbackRoutes.post("/bulk", async (c) => {
  const { sources, feedback, themes } = await c.req.json();

  // Insert sources
  if (sources && sources.length > 0) {
    for (const source of sources) {
      await c.env.DB.prepare(
        `
        INSERT OR REPLACE INTO sources (id, name, icon, color)
        VALUES (?, ?, ?, ?)
      `,
      )
        .bind(source.id, source.name, source.icon, source.color)
        .run();
    }
  }

  // Insert themes
  if (themes && themes.length > 0) {
    for (const theme of themes) {
      await c.env.DB.prepare(
        `
        INSERT OR REPLACE INTO themes (id, name, description, color)
        VALUES (?, ?, ?, ?)
      `,
      )
        .bind(theme.id, theme.name, theme.description, theme.color)
        .run();
    }
  }

  // Insert feedback
  let inserted = 0;
  if (feedback && feedback.length > 0) {
    for (const fb of feedback) {
      try {
        await c.env.DB.prepare(
          `
          INSERT OR REPLACE INTO feedback (id, source_id, content, author_name, author_id, external_url, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        )
          .bind(
            fb.id,
            fb.source_id,
            fb.content,
            fb.author_name || null,
            fb.author_id || null,
            fb.external_url || null,
            fb.created_at,
          )
          .run();
        inserted++;
      } catch (e) {
        console.error(`Failed to insert feedback ${fb.id}:`, e);
      }
    }
  }

  return c.json({
    message: "Bulk import complete",
    sources_count: sources?.length || 0,
    themes_count: themes?.length || 0,
    feedback_count: inserted,
  });
});

// DELETE /api/feedback/:id - Delete feedback
feedbackRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");

  // Delete theme associations first
  await c.env.DB.prepare(`DELETE FROM feedback_themes WHERE feedback_id = ?`)
    .bind(id)
    .run();

  // Delete feedback
  const result = await c.env.DB.prepare(`DELETE FROM feedback WHERE id = ?`)
    .bind(id)
    .run();

  if (result.meta.changes === 0) {
    return c.json({ error: "Feedback not found", code: "NOT_FOUND" }, 404);
  }

  return c.json({ message: "Feedback deleted" });
});

// GET /api/feedback/search - Search feedback with multiple filters
feedbackRoutes.get("/search", async (c) => {
  const {
    q,
    theme,
    source_id,
    sentiment,
    urgency,
    start_date,
    end_date,
    limit = "20",
  } = c.req.query();

  let query = `
    SELECT DISTINCT
      f.*,
      s.id as source_id,
      s.name as source_name,
      s.icon as source_icon,
      s.color as source_color
    FROM feedback f
    LEFT JOIN sources s ON f.source_id = s.id
  `;
  const params: any[] = [];

  // Join with themes if theme filter provided
  if (theme) {
    query += `
      INNER JOIN feedback_themes ft ON f.id = ft.feedback_id
      INNER JOIN themes t ON ft.theme_id = t.id
    `;
  }

  query += ` WHERE f.analyzed_at IS NOT NULL`;

  // Text search on content
  if (q) {
    query += ` AND f.content LIKE ?`;
    params.push(`%${q}%`);
  }

  if (theme) {
    query += ` AND t.name = ?`;
    params.push(theme);
  }

  if (source_id) {
    query += ` AND f.source_id = ?`;
    params.push(source_id);
  }

  if (sentiment) {
    query += ` AND f.sentiment = ?`;
    params.push(sentiment);
  }

  if (urgency) {
    query += ` AND f.urgency = ?`;
    params.push(urgency);
  }

  if (start_date) {
    query += ` AND f.created_at >= ?`;
    params.push(start_date);
  }

  if (end_date) {
    query += ` AND f.created_at <= ?`;
    params.push(end_date);
  }

  // Sort by relevance (urgency + sentiment)
  query += ` ORDER BY 
    CASE f.urgency 
      WHEN 'critical' THEN 1 
      WHEN 'high' THEN 2 
      WHEN 'medium' THEN 3 
      WHEN 'low' THEN 4 
      ELSE 5 
    END,
    CASE f.sentiment 
      WHEN 'negative' THEN 1 
      WHEN 'mixed' THEN 2 
      WHEN 'neutral' THEN 3 
      WHEN 'positive' THEN 4 
      ELSE 5 
    END,
    f.created_at DESC 
    LIMIT ?`;
  params.push(parseInt(limit));

  const result = await c.env.DB.prepare(query)
    .bind(...params)
    .all();

  // Get themes for each feedback item
  const feedbackWithThemes = await Promise.all(
    result.results.map(async (row: any) => {
      const themes = await c.env.DB.prepare(
        `
        SELECT t.id, t.name, t.color
        FROM themes t
        JOIN feedback_themes ft ON t.id = ft.theme_id
        WHERE ft.feedback_id = ?
      `,
      )
        .bind(row.id)
        .all();

      return {
        id: row.id,
        source_id: row.source_id,
        content: row.content,
        author_name: row.author_name,
        author_id: row.author_id,
        external_url: row.external_url,
        created_at: row.created_at,
        ingested_at: row.ingested_at,
        sentiment: row.sentiment,
        sentiment_score: row.sentiment_score,
        urgency: row.urgency,
        urgency_score: row.urgency_score,
        summary: row.summary,
        analyzed_at: row.analyzed_at,
        source: {
          id: row.source_id,
          name: row.source_name,
          icon: row.source_icon,
          color: row.source_color,
        },
        themes: themes.results,
      };
    }),
  );

  return c.json({ data: feedbackWithThemes });
});

// GET /api/feedback/sources/list - Get all sources
feedbackRoutes.get("/sources/list", async (c) => {
  const result = await c.env.DB.prepare(
    `
    SELECT s.*, COUNT(f.id) as feedback_count
    FROM sources s
    LEFT JOIN feedback f ON s.id = f.source_id
    GROUP BY s.id
    ORDER BY feedback_count DESC
  `,
  ).all();

  return c.json({ data: result.results });
});

// GET /api/feedback/themes/list - Get all themes with counts
feedbackRoutes.get("/themes/list", async (c) => {
  const result = await c.env.DB.prepare(
    `
    SELECT t.*, COUNT(ft.feedback_id) as feedback_count
    FROM themes t
    LEFT JOIN feedback_themes ft ON t.id = ft.theme_id
    GROUP BY t.id
    ORDER BY feedback_count DESC
  `,
  ).all();

  return c.json({ data: result.results });
});

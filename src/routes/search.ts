import { Hono } from "hono";
import type { Env, SearchResult } from "../types";

export const searchRoutes = new Hono<{ Bindings: Env }>();

// GET /api/search?q=... - Semantic search across feedback
searchRoutes.get("/", async (c) => {
  const query = c.req.query("q");
  const limit = parseInt(c.req.query("limit") || "10");

  if (!query) {
    return c.json(
      { error: 'Query parameter "q" is required', code: "VALIDATION_ERROR" },
      400,
    );
  }

  try {
    // Generate embedding for the search query
    const embeddingResult = await c.env.AI.run("@cf/baai/bge-base-en-v1.5", {
      text: query,
    });

    if (
      !embeddingResult ||
      !("data" in embeddingResult) ||
      !embeddingResult.data?.[0]
    ) {
      throw new Error("Failed to generate embedding");
    }

    const queryEmbedding = embeddingResult.data[0];

    // Search Vectorize index
    const searchResults = await c.env.VECTORIZE.query(queryEmbedding, {
      topK: limit,
      returnMetadata: "all",
    });

    if (!searchResults.matches || searchResults.matches.length === 0) {
      // Fallback to text search if no vector results
      return await textSearch(c, query, limit);
    }

    // Get full feedback details for matched IDs
    const feedbackIds = searchResults.matches.map((m: { id: string }) => m.id);
    const placeholders = feedbackIds.map(() => "?").join(",");

    const feedbackResult = await c.env.DB.prepare(
      `
      SELECT 
        f.*,
        s.name as source_name,
        s.icon as source_icon,
        s.color as source_color
      FROM feedback f
      LEFT JOIN sources s ON f.source_id = s.id
      WHERE f.id IN (${placeholders})
    `,
    )
      .bind(...feedbackIds)
      .all();

    // Map scores to feedback
    const scoreMap = new Map(
      searchResults.matches.map((m: { id: string; score: number }) => [
        m.id,
        m.score,
      ]),
    );

    const results: SearchResult[] = feedbackResult.results
      .map((row: any) => ({
        score: scoreMap.get(row.id) || 0,
        feedback: {
          ...row,
          source: {
            id: row.source_id,
            name: row.source_name,
            icon: row.source_icon,
            color: row.source_color,
          },
        },
      }))
      .sort((a: SearchResult, b: SearchResult) => b.score - a.score);

    return c.json({
      query,
      count: results.length,
      data: results,
    });
  } catch (e) {
    console.error("Semantic search failed, falling back to text search:", e);
    return await textSearch(c, query, limit);
  }
});

// Fallback text search
async function textSearch(c: any, query: string, limit: number) {
  const searchPattern = `%${query}%`;

  const result = await c.env.DB.prepare(
    `
    SELECT 
      f.*,
      s.name as source_name,
      s.icon as source_icon,
      s.color as source_color
    FROM feedback f
    LEFT JOIN sources s ON f.source_id = s.id
    WHERE f.content LIKE ? OR f.summary LIKE ?
    ORDER BY f.created_at DESC
    LIMIT ?
  `,
  )
    .bind(searchPattern, searchPattern, limit)
    .all();

  const results: SearchResult[] = result.results.map((row: any) => ({
    score: 1.0, // Text match score
    feedback: {
      ...row,
      source: {
        id: row.source_id,
        name: row.source_name,
        icon: row.source_icon,
        color: row.source_color,
      },
    },
  }));

  return c.json({
    query,
    count: results.length,
    search_type: "text",
    data: results,
  });
}

// POST /api/search/similar/:id - Find similar feedback to a given item
searchRoutes.post("/similar/:id", async (c) => {
  const id = c.req.param("id");
  const limit = parseInt(c.req.query("limit") || "5");

  // Get the feedback content
  const feedback = await c.env.DB.prepare(
    `
    SELECT content FROM feedback WHERE id = ?
  `,
  )
    .bind(id)
    .first<{ content: string }>();

  if (!feedback) {
    return c.json({ error: "Feedback not found", code: "NOT_FOUND" }, 404);
  }

  try {
    // Generate embedding for the feedback content
    const embeddingResult = await c.env.AI.run("@cf/baai/bge-base-en-v1.5", {
      text: feedback.content,
    });

    if (
      !embeddingResult ||
      !("data" in embeddingResult) ||
      !embeddingResult.data?.[0]
    ) {
      throw new Error("Failed to generate embedding");
    }

    const contentEmbedding = embeddingResult.data[0];

    // Search Vectorize, excluding the original feedback
    const searchResults = await c.env.VECTORIZE.query(contentEmbedding, {
      topK: limit + 1, // Get one extra to filter out self
      returnMetadata: "all",
    });

    // Filter out the original feedback
    const matches =
      searchResults.matches
        ?.filter((m: { id: string }) => m.id !== id)
        .slice(0, limit) || [];

    if (matches.length === 0) {
      return c.json({
        source_id: id,
        count: 0,
        data: [],
      });
    }

    // Get full feedback details
    const feedbackIds = matches.map((m: { id: string }) => m.id);
    const placeholders = feedbackIds.map(() => "?").join(",");

    const feedbackResult = await c.env.DB.prepare(
      `
      SELECT 
        f.*,
        s.name as source_name,
        s.icon as source_icon,
        s.color as source_color
      FROM feedback f
      LEFT JOIN sources s ON f.source_id = s.id
      WHERE f.id IN (${placeholders})
    `,
    )
      .bind(...feedbackIds)
      .all();

    const scoreMap = new Map(
      matches.map((m: { id: string; score: number }) => [m.id, m.score]),
    );

    const results = feedbackResult.results
      .map((row: any) => ({
        score: scoreMap.get(row.id) || 0,
        feedback: {
          ...row,
          source: {
            id: row.source_id,
            name: row.source_name,
            icon: row.source_icon,
            color: row.source_color,
          },
        },
      }))
      .sort((a: SearchResult, b: SearchResult) => b.score - a.score);

    return c.json({
      source_id: id,
      count: results.length,
      data: results,
    });
  } catch (e) {
    console.error("Similar search failed:", e);
    return c.json({
      source_id: id,
      count: 0,
      data: [],
      error: "Vector search not available",
    });
  }
});

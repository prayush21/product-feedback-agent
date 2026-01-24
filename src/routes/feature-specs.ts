import { Hono } from "hono";
import type { Env, FeatureSpec, FeatureSpecInput } from "../types";

export const featureSpecsRoutes = new Hono<{ Bindings: Env }>();

// GET /api/feature-specs - List feature specs with optional theme filter
featureSpecsRoutes.get("/", async (c) => {
  const { theme } = c.req.query();

  let query = `
    SELECT * FROM feature_specs
    WHERE 1=1
  `;
  const params: any[] = [];

  if (theme) {
    // Search for theme in JSON array using LIKE
    query += ` AND theme_ids LIKE ?`;
    params.push(`%"${theme}"%`);
  }

  query += ` ORDER BY updated_at DESC`;

  const result = await c.env.DB.prepare(query)
    .bind(...params)
    .all();

  // Parse JSON fields
  const specs = result.results.map((row: any) => ({
    id: row.id,
    title: row.title,
    requirements: row.requirements,
    context_feedback_ids: JSON.parse(row.context_feedback_ids),
    theme_ids: JSON.parse(row.theme_ids),
    ai_mode: row.ai_mode,
    is_note: row.is_note === 1,
    conversation: row.conversation ? JSON.parse(row.conversation) : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));

  return c.json({ data: specs });
});

// GET /api/feature-specs/:id - Get single feature spec
featureSpecsRoutes.get("/:id", async (c) => {
  const id = c.req.param("id");

  const spec = await c.env.DB.prepare(
    `SELECT * FROM feature_specs WHERE id = ?`,
  )
    .bind(id)
    .first();

  if (!spec) {
    return c.json({ error: "Feature spec not found", code: "NOT_FOUND" }, 404);
  }

  // Parse JSON fields
  return c.json({
    id: spec.id,
    title: spec.title,
    requirements: spec.requirements,
    context_feedback_ids: JSON.parse(spec.context_feedback_ids as string),
    theme_ids: JSON.parse(spec.theme_ids as string),
    ai_mode: spec.ai_mode,
    is_note: (spec as any).is_note === 1,
    conversation: spec.conversation
      ? JSON.parse(spec.conversation as string)
      : null,
    created_at: spec.created_at,
    updated_at: spec.updated_at,
  });
});

// POST /api/feature-specs - Create new feature spec
featureSpecsRoutes.post("/", async (c) => {
  const body = await c.req.json<FeatureSpecInput>();
  const {
    title,
    requirements,
    context_feedback_ids = [],
    theme_ids = [],
    ai_mode,
    is_note,
    conversation,
  } = body;

  // Basic validation - title and requirements always required
  if (!title || !requirements) {
    return c.json(
      {
        error: "Missing required fields: title, requirements",
        code: "VALIDATION_ERROR",
      },
      400,
    );
  }

  // For full feature specs (not notes), apply stricter validation
  if (!is_note) {
    if (requirements.length < 100) {
      return c.json(
        {
          error: "Requirements must be at least 100 characters",
          code: "VALIDATION_ERROR",
        },
        400,
      );
    }

    if (context_feedback_ids.length === 0) {
      return c.json(
        {
          error: "At least one feedback item is required",
          code: "VALIDATION_ERROR",
        },
        400,
      );
    }

    if (context_feedback_ids.length > 20) {
      return c.json(
        {
          error: "Maximum 20 feedback items allowed",
          code: "VALIDATION_ERROR",
        },
        400,
      );
    }
  }

  const id = `spec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const now = new Date().toISOString();

  await c.env.DB.prepare(
    `
    INSERT INTO feature_specs 
    (id, title, requirements, context_feedback_ids, theme_ids, ai_mode, is_note, conversation, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
  )
    .bind(
      id,
      title,
      requirements,
      JSON.stringify(context_feedback_ids),
      JSON.stringify(theme_ids),
      ai_mode || "validator",
      is_note ? 1 : 0,
      conversation ? JSON.stringify(conversation) : null,
      now,
      now,
    )
    .run();

  const created = await c.env.DB.prepare(
    `SELECT * FROM feature_specs WHERE id = ?`,
  )
    .bind(id)
    .first();

  return c.json(
    {
      id: created!.id,
      title: created!.title,
      requirements: created!.requirements,
      context_feedback_ids: JSON.parse(created!.context_feedback_ids as string),
      theme_ids: JSON.parse(created!.theme_ids as string),
      ai_mode: created!.ai_mode,
      is_note: created!.is_note === 1,
      conversation: created!.conversation
        ? JSON.parse(created!.conversation as string)
        : null,
      created_at: created!.created_at,
      updated_at: created!.updated_at,
    },
    201,
  );
});

// PUT /api/feature-specs/:id - Update feature spec
featureSpecsRoutes.put("/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json<Partial<FeatureSpecInput>>();

  // Check if spec exists
  const existing = await c.env.DB.prepare(
    `SELECT * FROM feature_specs WHERE id = ?`,
  )
    .bind(id)
    .first();

  if (!existing) {
    return c.json({ error: "Feature spec not found", code: "NOT_FOUND" }, 404);
  }

  const isNote = body.is_note ?? (existing as any).is_note === 1;

  // Build update query dynamically
  const updates: string[] = [];
  const params: any[] = [];

  if (body.title !== undefined) {
    updates.push("title = ?");
    params.push(body.title);
  }

  if (body.requirements !== undefined) {
    // Only enforce min length for non-notes
    if (!isNote && body.requirements.length < 100) {
      return c.json(
        {
          error: "Requirements must be at least 100 characters",
          code: "VALIDATION_ERROR",
        },
        400,
      );
    }
    updates.push("requirements = ?");
    params.push(body.requirements);
  }

  if (body.context_feedback_ids !== undefined) {
    // Only enforce for non-notes
    if (
      !isNote &&
      (body.context_feedback_ids.length === 0 ||
        body.context_feedback_ids.length > 20)
    ) {
      return c.json(
        {
          error: "Context feedback must contain 1-20 items",
          code: "VALIDATION_ERROR",
        },
        400,
      );
    }
    updates.push("context_feedback_ids = ?");
    params.push(JSON.stringify(body.context_feedback_ids));
  }

  if (body.theme_ids !== undefined) {
    updates.push("theme_ids = ?");
    params.push(JSON.stringify(body.theme_ids));
  }

  if (body.ai_mode !== undefined) {
    updates.push("ai_mode = ?");
    params.push(body.ai_mode);
  }

  if (body.is_note !== undefined) {
    updates.push("is_note = ?");
    params.push(body.is_note ? 1 : 0);
  }

  if (body.conversation !== undefined) {
    updates.push("conversation = ?");
    params.push(body.conversation ? JSON.stringify(body.conversation) : null);
  }

  if (updates.length === 0) {
    return c.json(
      { error: "No fields to update", code: "VALIDATION_ERROR" },
      400,
    );
  }

  updates.push("updated_at = ?");
  params.push(new Date().toISOString());
  params.push(id);

  await c.env.DB.prepare(
    `UPDATE feature_specs SET ${updates.join(", ")} WHERE id = ?`,
  )
    .bind(...params)
    .run();

  const updated = await c.env.DB.prepare(
    `SELECT * FROM feature_specs WHERE id = ?`,
  )
    .bind(id)
    .first();

  return c.json({
    id: updated!.id,
    title: updated!.title,
    requirements: updated!.requirements,
    context_feedback_ids: JSON.parse(updated!.context_feedback_ids as string),
    theme_ids: JSON.parse(updated!.theme_ids as string),
    ai_mode: updated!.ai_mode,
    is_note: (updated as any)!.is_note === 1,
    conversation: updated!.conversation
      ? JSON.parse(updated!.conversation as string)
      : null,
    created_at: updated!.created_at,
    updated_at: updated!.updated_at,
  });
});

// DELETE /api/feature-specs/:id - Delete feature spec
featureSpecsRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");

  const result = await c.env.DB.prepare(
    `DELETE FROM feature_specs WHERE id = ?`,
  )
    .bind(id)
    .run();

  if (result.meta.changes === 0) {
    return c.json({ error: "Feature spec not found", code: "NOT_FOUND" }, 404);
  }

  return c.json({ message: "Feature spec deleted" });
});

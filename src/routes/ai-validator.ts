import { Hono } from "hono";
import type { Env, Feedback } from "../types";

export const aiValidatorRoutes = new Hono<{ Bindings: Env }>();

// AI Validation Response Types
interface ValidatorResponse {
  mode: "validator";
  coverage_score: number;
  addressed_feedback: Array<{
    feedback_id: string;
    how_addressed: string;
  }>;
  unaddressed_feedback: Array<{
    feedback_id: string;
    missing_requirement: string;
  }>;
  gaps: string[];
  suggestions: string[];
}

interface SoundingBoardResponse {
  mode: "sounding_board";
  creative_suggestions: string[];
  alternative_approaches: string[];
  edge_cases: string[];
  enhancement_ideas: string[];
  questions_to_explore: string[];
  risks_to_consider: string[];
}

interface FeedbackItem {
  id: string;
  content: string;
  sentiment?: string;
  urgency?: string;
  summary?: string;
}

interface ValidationRequest {
  requirements: string;
  feedback_items: FeedbackItem[];
  mode: "validator" | "sounding_board";
}

interface ChatRequest {
  message: string;
  feedback_items: FeedbackItem[];
  mode: "validator" | "sounding_board" | "auto";
  conversation_history?: Array<{ role: string; content: string }>;
}

interface ChatResponse {
  response: string;
  mode: "validator" | "sounding_board";
}

// POST /api/ai/validate-feature - Validate feature requirements against feedback
aiValidatorRoutes.post("/validate-feature", async (c) => {
  const body = await c.req.json<ValidationRequest>();
  const { requirements, feedback_items, mode = "validator" } = body;

  // Validation
  if (!requirements || requirements.length < 100) {
    return c.json(
      {
        error: "Requirements must be at least 100 characters",
        code: "VALIDATION_ERROR",
      },
      400,
    );
  }

  if (!feedback_items || feedback_items.length === 0) {
    return c.json(
      {
        error: "At least one feedback item is required",
        code: "VALIDATION_ERROR",
      },
      400,
    );
  }

  if (feedback_items.length > 20) {
    return c.json(
      {
        error: "Maximum 20 feedback items allowed",
        code: "VALIDATION_ERROR",
      },
      400,
    );
  }

  // Generate cache key
  const cacheKey = `ai-validation:${mode}:${hashString(requirements + JSON.stringify(feedback_items.map((f) => f.id)))}`;

  // Check cache
  const cached = await c.env.CACHE.get(cacheKey);
  if (cached) {
    return c.json(JSON.parse(cached));
  }

  try {
    // Build appropriate prompt based on mode
    const prompt =
      mode === "validator"
        ? buildValidatorPrompt(requirements, feedback_items)
        : buildSoundingBoardPrompt(requirements, feedback_items);

    // Call Workers AI
    const response = await c.env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        {
          role: "system",
          content:
            mode === "validator"
              ? "You are an expert Product Requirements Validator. Your task is to meticulously analyze whether proposed feature requirements fully address user feedback and issues. For each feedback item, determine if and how it's addressed in the requirements. Identify gaps, missing considerations, and provide specific suggestions. Return only valid JSON."
              : "You are a Creative Product Strategist. Help explore and enhance feature ideas with creative insights. Return structured JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: mode === "validator" ? 0.3 : 0.7, // Lower temp for validator, higher for creative mode
      max_tokens: 2000,
    });

    // Parse AI response
    let result: ValidatorResponse | SoundingBoardResponse;

    if (mode === "validator") {
      result = parseValidatorResponse(response, feedback_items);
    } else {
      result = parseSoundingBoardResponse(response);
    }

    // Cache result for 1 hour
    await c.env.CACHE.put(cacheKey, JSON.stringify(result), {
      expirationTtl: 3600,
    });

    return c.json(result);
  } catch (error) {
    console.error("AI validation error:", error);
    return c.json(
      {
        error: "AI validation failed",
        code: "AI_ERROR",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      500,
    );
  }
});

// Build validator prompt
function buildValidatorPrompt(
  requirements: string,
  feedback_items: FeedbackItem[],
): string {
  const feedbackList = feedback_items
    .map(
      (fb, idx) =>
        `${idx + 1}. [ID: ${fb.id}] ${fb.summary || fb.content.substring(0, 150)}... (Sentiment: ${fb.sentiment || "unknown"}, Urgency: ${fb.urgency || "unknown"})`,
    )
    .join("\n");

  return `You are analyzing if proposed feature requirements comprehensively address all user feedback and issues.

Your task: For EACH feedback item below, determine if the proposed requirements address it. Be specific about how each issue is resolved or why it's not addressed.

FEEDBACK ITEMS (${feedback_items.length} total):
${feedbackList}

PROPOSED REQUIREMENTS:
${requirements}

Analyze EACH feedback item individually and return ONLY valid JSON in this exact format:
{
  "coverage_score": <number 0-100>,
  "addressed_feedback": [
    {"feedback_id": "<id>", "how_addressed": "<explanation>"}
  ],
  "unaddressed_feedback": [
    {"feedback_id": "<id>", "missing_requirement": "<what's missing>"}
  ],
  "gaps": ["<gap description>"],
  "suggestions": ["<suggestion>"]
}

Requirements:
- coverage_score: Calculate as (addressed_count / total_feedback) * 100. Be strict - only count fully addressed items.
- addressed_feedback: For EACH addressed item, specify the feedback_id and explain exactly which part of the requirements addresses it
- unaddressed_feedback: For EACH unaddressed item, specify the feedback_id and what specific requirement is missing
- gaps: List overarching gaps or patterns in what's missing from requirements
- suggestions: Provide 3-5 specific, actionable suggestions to improve coverage

IMPORTANT: Analyze ALL ${feedback_items.length} feedback items. Every item must appear in either addressed_feedback or unaddressed_feedback.

Return ONLY the JSON, no additional text.`;
}

// Build sounding board prompt
function buildSoundingBoardPrompt(
  requirements: string,
  feedback_items: FeedbackItem[],
): string {
  const feedbackList = feedback_items
    .map(
      (fb, idx) =>
        `${idx + 1}. [${fb.sentiment || "neutral"}${fb.urgency ? `, ${fb.urgency} urgency` : ""}] ${fb.summary || fb.content.substring(0, 200)}`,
    )
    .join("\n");

  return `You are a creative product strategist and sounding board for a Product Manager. Your role is to help them explore and refine their feature idea by providing thoughtful insights, alternatives, and considerations.

You have been provided with ${feedback_items.length} pieces of user feedback that represent real user needs, pain points, and desires. Use this feedback as context to ground your analysis and suggestions.

USER FEEDBACK CONTEXT:
${feedbackList}

PRODUCT MANAGER'S FEATURE IDEA/REQUIREMENT:
${requirements}

Your task: Act as a creative sounding board to help the PM think through this idea. Consider the user feedback context when providing your insights. Think about:
- How this idea aligns with or addresses the user feedback
- Creative ways to enhance the idea based on user needs
- Alternative approaches that might better serve users
- Important edge cases and scenarios users might encounter
- Questions that need answers before moving forward
- Potential risks or challenges

Provide your analysis in ONLY valid JSON format:
{
  "creative_suggestions": ["<suggestion that builds on the idea, grounded in user feedback>"],
  "alternative_approaches": ["<different way to address the same user needs>"],
  "edge_cases": ["<scenarios to consider based on feedback patterns>"],
  "enhancement_ideas": ["<additional features that could address related feedback>"],
  "questions_to_explore": ["<important questions about user needs, feasibility, or impact>"],
  "risks_to_consider": ["<potential risks in terms of UX, technical, or business impact>"]
}

Guidelines:
- Each array should have 3-5 thoughtful items
- Reference specific user feedback when relevant
- Be constructive and creative, not just critical
- Consider both short-term and long-term implications
- Think holistically about user experience, technical feasibility, and business value

Return ONLY the JSON, no additional text.`;
}

// Parse validator response
function parseValidatorResponse(
  aiResponse: any,
  feedback_items: FeedbackItem[],
): ValidatorResponse {
  try {
    // Extract JSON from response
    let jsonText = "";
    if (typeof aiResponse.response === "string") {
      jsonText = aiResponse.response;
    } else if (aiResponse.response?.response) {
      jsonText = aiResponse.response.response;
    } else {
      jsonText = JSON.stringify(aiResponse);
    }

    // Try to extract JSON from markdown code blocks
    const jsonMatch =
      jsonText.match(/```json\s*([\s\S]*?)\s*```/) ||
      jsonText.match(/```\s*([\s\S]*?)\s*```/) ||
      jsonText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      jsonText = jsonMatch[1] || jsonMatch[0];
    }

    const parsed = JSON.parse(jsonText);

    // Validate and return with defaults
    return {
      mode: "validator",
      coverage_score: Math.min(100, Math.max(0, parsed.coverage_score || 0)),
      addressed_feedback: Array.isArray(parsed.addressed_feedback)
        ? parsed.addressed_feedback
        : [],
      unaddressed_feedback: Array.isArray(parsed.unaddressed_feedback)
        ? parsed.unaddressed_feedback
        : [],
      gaps: Array.isArray(parsed.gaps) ? parsed.gaps : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
    };
  } catch (error) {
    console.error("Error parsing validator response:", error);
    // Return fallback response
    return {
      mode: "validator",
      coverage_score: 50,
      addressed_feedback: [],
      unaddressed_feedback: feedback_items.map((fb) => ({
        feedback_id: fb.id,
        missing_requirement:
          "Unable to determine coverage - please review manually",
      })),
      gaps: ["AI analysis failed - manual review required"],
      suggestions: ["Please try again or review requirements manually"],
    };
  }
}

// Parse sounding board response
function parseSoundingBoardResponse(aiResponse: any): SoundingBoardResponse {
  try {
    // Extract JSON from response
    let jsonText = "";
    if (typeof aiResponse.response === "string") {
      jsonText = aiResponse.response;
    } else if (aiResponse.response?.response) {
      jsonText = aiResponse.response.response;
    } else {
      jsonText = JSON.stringify(aiResponse);
    }

    // Try to extract JSON from markdown code blocks
    const jsonMatch =
      jsonText.match(/```json\s*([\s\S]*?)\s*```/) ||
      jsonText.match(/```\s*([\s\S]*?)\s*```/) ||
      jsonText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      jsonText = jsonMatch[1] || jsonMatch[0];
    }

    const parsed = JSON.parse(jsonText);

    // Validate and return with defaults
    return {
      mode: "sounding_board",
      creative_suggestions: Array.isArray(parsed.creative_suggestions)
        ? parsed.creative_suggestions
        : [],
      alternative_approaches: Array.isArray(parsed.alternative_approaches)
        ? parsed.alternative_approaches
        : [],
      edge_cases: Array.isArray(parsed.edge_cases) ? parsed.edge_cases : [],
      enhancement_ideas: Array.isArray(parsed.enhancement_ideas)
        ? parsed.enhancement_ideas
        : [],
      questions_to_explore: Array.isArray(parsed.questions_to_explore)
        ? parsed.questions_to_explore
        : [],
      risks_to_consider: Array.isArray(parsed.risks_to_consider)
        ? parsed.risks_to_consider
        : [],
    };
  } catch (error) {
    console.error("Error parsing sounding board response:", error);
    // Return fallback response
    return {
      mode: "sounding_board",
      creative_suggestions: [
        "Unable to generate suggestions - please try again",
      ],
      alternative_approaches: [],
      edge_cases: [],
      enhancement_ideas: [],
      questions_to_explore: [],
      risks_to_consider: ["AI analysis failed - manual review recommended"],
    };
  }
}

// Simple string hash function for cache keys
function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}

// POST /api/ai/chat - AI chat for playground conversations
aiValidatorRoutes.post("/chat", async (c) => {
  const body = await c.req.json<ChatRequest>();
  const {
    message,
    feedback_items,
    mode = "auto",
    conversation_history = [],
  } = body;

  // Validation
  if (!message || message.length < 20) {
    return c.json(
      {
        error: "Message must be at least 20 characters",
        code: "VALIDATION_ERROR",
      },
      400,
    );
  }

  if (!feedback_items || feedback_items.length === 0) {
    return c.json(
      {
        error: "At least one feedback item is required",
        code: "VALIDATION_ERROR",
      },
      400,
    );
  }

  if (feedback_items.length > 20) {
    return c.json(
      {
        error: "Maximum 20 feedback items allowed",
        code: "VALIDATION_ERROR",
      },
      400,
    );
  }

  try {
    // Determine actual mode (auto means validator for first message, sounding_board otherwise)
    const actualMode =
      mode === "auto"
        ? conversation_history.length === 0
          ? "validator"
          : "sounding_board"
        : mode;

    // Build context from feedback
    const feedbackContext = feedback_items
      .map(
        (fb, idx) =>
          `${idx + 1}. [${fb.sentiment || "neutral"}] ${fb.summary || fb.content.substring(0, 150)}...`,
      )
      .join("\n");

    // Build prompt based on mode
    let systemPrompt = "";
    let userPrompt = "";

    if (actualMode === "validator") {
      systemPrompt = `You are a Product Requirements Validator. Your role is to help product managers validate their feature ideas against user feedback. Analyze coverage, identify gaps, and provide constructive suggestions. Be thorough but conversational.`;

      userPrompt = `CONTEXT - User Feedback (${feedback_items.length} items):
${feedbackContext}

USER'S FEATURE IDEA:
${message}

Provide a conversational analysis covering:
1. How well this idea addresses the feedback (coverage)
2. Which specific feedback items are addressed
3. What might be missing or unaddressed
4. Concrete suggestions to improve coverage

Keep it conversational and actionable. Use markdown formatting for clarity.`;
    } else {
      systemPrompt = `You are a Creative Product Strategist. Your role is to help product managers explore and enhance their feature ideas through creative brainstorming. Ask thought-provoking questions, suggest alternatives, and help uncover edge cases. Be imaginative but practical.`;

      userPrompt = `CONTEXT - User Feedback (${feedback_items.length} items):
${feedbackContext}

${
  conversation_history.length > 0
    ? `CONVERSATION SO FAR:\n${conversation_history
        .slice(-3)
        .map(
          (msg) =>
            `${msg.role.toUpperCase()}: ${msg.content.substring(0, 200)}...`,
        )
        .join("\n")}\n\n`
    : ""
}USER'S MESSAGE:
${message}

Respond conversationally by:
1. Acknowledging their input
2. Offering creative suggestions or alternatives
3. Raising important questions or edge cases
4. Suggesting enhancements they might not have considered

Be engaging, creative, and help them think deeply about their idea. Use markdown formatting.`;
    }

    // Call Workers AI
    const response = await c.env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      temperature: actualMode === "validator" ? 0.4 : 0.7,
      max_tokens: 1500,
    });

    // Extract response text
    let responseText = "";
    if (typeof response.response === "string") {
      responseText = response.response;
    } else if (response.response?.response) {
      responseText = response.response.response;
    } else if (typeof response === "string") {
      responseText = response;
    } else {
      responseText = JSON.stringify(response);
    }

    const result: ChatResponse = {
      response: responseText.trim(),
      mode: actualMode,
    };

    return c.json(result);
  } catch (error) {
    console.error("AI chat error:", error);
    return c.json(
      {
        error: "AI chat failed",
        code: "AI_ERROR",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      500,
    );
  }
});

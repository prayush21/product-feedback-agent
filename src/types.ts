// Type definitions for Feedback Pulse

// Cloudflare bindings
export interface Env {
  DB: D1Database;
  CACHE: KVNamespace;
  VECTORIZE: VectorizeIndex;
  AI: Ai;
  ENVIRONMENT: string;
}

// Database models
export interface Source {
  id: string;
  name: string;
  icon: string;
  color: string;
  created_at: string;
}

export interface Feedback {
  id: string;
  source_id: string;
  content: string;
  author_name: string | null;
  author_id: string | null;
  external_url: string | null;
  created_at: string;
  ingested_at: string;
  // Analysis fields
  sentiment: SentimentType | null;
  sentiment_score: number | null;
  urgency: UrgencyType | null;
  urgency_score: number | null;
  summary: string | null;
  analyzed_at: string | null;
}

export interface FeedbackWithSource extends Feedback {
  source: Source;
  themes?: Theme[];
}

export interface Theme {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  created_at: string;
}

export interface FeedbackTheme {
  feedback_id: string;
  theme_id: string;
  confidence: number;
}

export interface FeatureRequest {
  id: string;
  title: string;
  description: string | null;
  priority_score: number;
  mention_count: number;
  status: FeatureRequestStatus;
  first_mentioned_at: string | null;
  last_mentioned_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FeatureSpec {
  id: string;
  title: string;
  requirements: string;
  context_feedback_ids: string[]; // JSON array stored as string in DB
  theme_ids: string[]; // JSON array stored as string in DB
  ai_mode: "validator" | "sounding_board";
  is_note?: boolean; // True if this is a simple note without feedback context
  conversation?: Array<{
    role: "user" | "ai";
    content: string;
    mode?: string;
    timestamp: string;
  }> | null;
  created_at: string;
  updated_at: string;
}

export interface FeatureSpecInput {
  title: string;
  requirements: string;
  context_feedback_ids: string[];
  theme_ids: string[];
  ai_mode?: "validator" | "sounding_board";
  is_note?: boolean; // True if this is a simple note without feedback context
  conversation?: Array<{
    role: "user" | "ai";
    content: string;
    mode?: string;
    timestamp: string;
  }> | null;
}

// Enums
export type SentimentType = "positive" | "negative" | "neutral" | "mixed";
export type UrgencyType = "critical" | "high" | "medium" | "low";
export type FeatureRequestStatus =
  | "open"
  | "planned"
  | "in_progress"
  | "shipped"
  | "declined";

// API request/response types
export interface FeedbackInput {
  source_id: string;
  content: string;
  author_name?: string;
  author_id?: string;
  external_url?: string;
  created_at: string;
}

export interface AnalysisResult {
  sentiment: SentimentType;
  sentiment_score: number;
  urgency: UrgencyType;
  urgency_score: number;
  summary: string;
  themes: string[];
}

export interface InsightsSummary {
  period: {
    start: string;
    end: string;
  };
  total_feedback: number;
  analyzed_feedback: number;
  sentiment_breakdown: {
    positive: number;
    negative: number;
    neutral: number;
    mixed: number;
  };
  urgency_breakdown: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  top_themes: ThemeStats[];
  ai_summary: string;
  recent_highlights: FeedbackWithSource[];
}

export interface ThemeStats {
  id: string;
  name: string;
  color: string | null;
  count: number;
  avg_sentiment: number;
}

export interface SearchResult {
  feedback: FeedbackWithSource;
  score: number;
}

// Filter options for feedback queries
export interface FeedbackFilters {
  source_id?: string;
  sentiment?: SentimentType;
  urgency?: UrgencyType;
  theme_id?: string;
  start_date?: string;
  end_date?: string;
  analyzed?: boolean;
  limit?: number;
  offset?: number;
}

// Chart/visualization data
export interface SentimentTrendPoint {
  date: string;
  positive: number;
  negative: number;
  neutral: number;
  total: number;
}

export interface SourceDistribution {
  source_id: string;
  source_name: string;
  source_icon: string;
  count: number;
  avg_sentiment: number;
}

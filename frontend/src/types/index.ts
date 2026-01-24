// Types for the Feedback Pulse application

export interface Source {
  id: string;
  name: string;
  icon?: string;
  color?: string;
}

export interface Theme {
  id?: string;
  name: string;
  color?: string;
  count?: number;
  feedback_count?: number;
  avg_sentiment?: number;
}

export interface Feedback {
  id: string;
  content: string;
  summary?: string;
  author_name?: string;
  author_email?: string;
  source_id?: string;
  source?: Source;
  sentiment?: "positive" | "negative" | "neutral" | "mixed";
  sentiment_score?: number;
  urgency?: "critical" | "high" | "medium" | "low";
  themes?: Theme[];
  created_at: string;
  analyzed_at?: string;
  score?: number; // For search results
}

export interface SummaryData {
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
  top_themes: Theme[];
  recent_highlights: Feedback[];
  ai_summary?: string;
  period?: {
    start: string;
    end: string;
  };
}

export interface Priority {
  id?: string;
  name: string;
  mention_count: number;
  avg_sentiment: number;
  priority_score: number;
  last_mentioned?: string;
}

export interface FeatureSpec {
  id: string;
  title: string;
  requirements: string;
  theme_ids?: string[];
  context_feedback_ids?: string[];
  created_at: string;
  updated_at?: string;
  is_note?: boolean; // Indicates if this is a user-created note
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  mode?: "validator" | "sounding_board";
  timestamp: string;
}

export interface PlaygroundState {
  isOpen: boolean;
  view: "workspace" | "chat";
  primaryTheme: Theme | null;
  linkedThemes: string[];
  selectedFeedback: Feedback[];
  conversation: Message[];
  currentInput: string;
  aiMode: "validator" | "sounding_board";
  isProcessing: boolean;
  feedbackPaneVisible: boolean;
  currentSpecId: string | null;
  hasUnsavedChanges: boolean;
  synthesizedRequirements: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination?: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface ToastMessage {
  id: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
}

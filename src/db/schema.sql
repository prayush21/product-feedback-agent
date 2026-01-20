-- Feedback Pulse Database Schema
-- Run with: npm run db:init

-- Drop existing tables if they exist
DROP TABLE IF EXISTS feedback_themes;
DROP TABLE IF EXISTS feature_requests;
DROP TABLE IF EXISTS themes;
DROP TABLE IF EXISTS feedback;
DROP TABLE IF EXISTS sources;

-- Sources of feedback
CREATE TABLE sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Main feedback table
CREATE TABLE feedback (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  content TEXT NOT NULL,
  author_name TEXT,
  author_id TEXT,
  external_url TEXT,
  created_at TEXT NOT NULL,
  ingested_at TEXT DEFAULT (datetime('now')),
  
  -- AI Analysis fields (populated after analysis)
  sentiment TEXT,           -- 'positive', 'negative', 'neutral', 'mixed'
  sentiment_score REAL,     -- -1.0 to 1.0
  urgency TEXT,             -- 'critical', 'high', 'medium', 'low'
  urgency_score REAL,       -- 0.0 to 1.0
  summary TEXT,             -- AI-generated one-line summary
  analyzed_at TEXT,
  
  FOREIGN KEY (source_id) REFERENCES sources(id)
);

-- Extracted themes/topics
CREATE TABLE themes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  color TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Many-to-many relationship: feedback <-> themes
CREATE TABLE feedback_themes (
  feedback_id TEXT NOT NULL,
  theme_id TEXT NOT NULL,
  confidence REAL DEFAULT 1.0,  -- 0.0 to 1.0, how confident is the AI
  PRIMARY KEY (feedback_id, theme_id),
  FOREIGN KEY (feedback_id) REFERENCES feedback(id) ON DELETE CASCADE,
  FOREIGN KEY (theme_id) REFERENCES themes(id) ON DELETE CASCADE
);

-- Feature requests extracted from feedback
CREATE TABLE feature_requests (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  priority_score REAL DEFAULT 0.0,  -- Calculated score
  mention_count INTEGER DEFAULT 1,
  status TEXT DEFAULT 'open',       -- 'open', 'planned', 'in_progress', 'shipped', 'declined'
  first_mentioned_at TEXT,
  last_mentioned_at TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Indexes for common queries
CREATE INDEX idx_feedback_source ON feedback(source_id);
CREATE INDEX idx_feedback_created ON feedback(created_at);
CREATE INDEX idx_feedback_sentiment ON feedback(sentiment);
CREATE INDEX idx_feedback_urgency ON feedback(urgency);
CREATE INDEX idx_feedback_analyzed ON feedback(analyzed_at);
CREATE INDEX idx_feedback_themes_feedback ON feedback_themes(feedback_id);
CREATE INDEX idx_feedback_themes_theme ON feedback_themes(theme_id);
CREATE INDEX idx_feature_requests_status ON feature_requests(status);
CREATE INDEX idx_feature_requests_priority ON feature_requests(priority_score DESC);

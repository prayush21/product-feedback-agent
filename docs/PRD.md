# Product Feedback Agent - Product Requirements Document

## Overview

**Product Name:** Feedback Pulse  
**One-liner:** AI-powered feedback aggregation and analysis tool for Product Managers  
**Target User:** Product Managers at SaaS companies  
**Demo Product Context:** NotebookLM (AI-powered notebook/research assistant)

---

## Problem Statement

Product Managers receive feedback from multiple scattered sources daily:

- Customer Support Tickets (Zendesk, Intercom)
- Community channels (Discord, Slack)
- Code repositories (GitHub Issues)
- Social media (Twitter/X)
- App stores (iOS App Store, Google Play)
- Email and surveys

This fragmentation makes it difficult to:

1. Get a unified view of customer sentiment
2. Identify recurring themes and pain points
3. Prioritize features based on real user demand
4. Track sentiment changes after feature releases

---

## Solution

An AI-powered agent that:

1. **Aggregates** feedback from multiple sources into a unified view
2. **Analyzes** each piece of feedback for sentiment, urgency, and themes
3. **Summarizes** feedback into actionable insights
4. **Prioritizes** feature requests based on severity, quantity, and recency
5. **Enables** semantic search to find related feedback

---

## User Stories

| As a PM, I want to...                        | So that I can...       |
| -------------------------------------------- | ---------------------- |
| See a summary of yesterday's feedback        | Start my day informed  |
| Know how users are reacting to a new feature | Measure launch success |
| Find all feedback about a specific topic     | Deep-dive into issues  |
| See trending themes over time                | Identify patterns      |
| Get a prioritized list of feature requests   | Plan my roadmap        |
| Filter feedback by source, sentiment, date   | Focus on what matters  |

---

## Architecture

### Cloudflare Products Used

| Product        | Purpose                      | Why This Product                                                    |
| -------------- | ---------------------------- | ------------------------------------------------------------------- |
| **Workers**    | API hosting & orchestration  | Serverless, globally distributed, handles all HTTP requests         |
| **D1**         | Relational database          | SQL queries for filtering, aggregation; structured feedback storage |
| **Workers AI** | Sentiment, themes, summaries | Built-in LLMs, no external API needed, low latency                  |
| **Vectorize**  | Semantic search              | Vector embeddings for natural language queries                      |
| **KV**         | Caching & config             | Fast reads for cached summaries, user preferences                   |

### System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      CLOUDFLARE WORKERS                         │
│                  (Hono Router + API Endpoints)                  │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ /feedback│  │/insights │  │ /search  │  │ /analyze │        │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘        │
└───────┼─────────────┼─────────────┼─────────────┼───────────────┘
        │             │             │             │
        ▼             ▼             ▼             ▼
┌───────────────┐ ┌───────────┐ ┌───────────┐ ┌───────────────┐
│      D1       │ │    KV     │ │ Vectorize │ │  Workers AI   │
│  (Feedback    │ │ (Cached   │ │ (Semantic │ │ (Llama 3.1,   │
│   Storage)    │ │ Summaries)│ │  Search)  │ │  BGE Embed)   │
└───────────────┘ └───────────┘ └───────────┘ └───────────────┘
```

---

# Backend Requirements

## API Endpoints

### Feedback Management

| Method   | Endpoint             | Description                                                |
| -------- | -------------------- | ---------------------------------------------------------- |
| `GET`    | `/api/feedback`      | List feedback with filters (source, sentiment, date range) |
| `GET`    | `/api/feedback/:id`  | Get single feedback with full analysis                     |
| `POST`   | `/api/feedback`      | Ingest new feedback (triggers async analysis)              |
| `POST`   | `/api/feedback/bulk` | Bulk import feedback from mock data                        |
| `DELETE` | `/api/feedback/:id`  | Remove feedback item                                       |

### Analysis

| Method | Endpoint             | Description                               |
| ------ | -------------------- | ----------------------------------------- |
| `POST` | `/api/analyze/:id`   | Trigger AI analysis for specific feedback |
| `POST` | `/api/analyze/batch` | Analyze all unprocessed feedback          |

### Insights & Summaries

| Method | Endpoint                        | Description                                      |
| ------ | ------------------------------- | ------------------------------------------------ |
| `GET`  | `/api/insights/summary`         | AI-generated summary (daily/weekly/custom range) |
| `GET`  | `/api/insights/themes`          | Top themes with counts and sentiment             |
| `GET`  | `/api/insights/priorities`      | Prioritized feature requests                     |
| `GET`  | `/api/insights/sentiment-trend` | Sentiment over time                              |
| `GET`  | `/api/insights/sources`         | Breakdown by feedback source                     |

### Semantic Search

| Method | Endpoint                  | Description                             |
| ------ | ------------------------- | --------------------------------------- |
| `GET`  | `/api/search?q=...`       | Natural language search across feedback |
| `POST` | `/api/search/similar/:id` | Find feedback similar to a given item   |

## Database Schema (D1)

### Tables

```sql
-- Sources of feedback
CREATE TABLE sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT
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

  -- AI Analysis fields
  sentiment TEXT,
  sentiment_score REAL,
  urgency TEXT,
  urgency_score REAL,
  summary TEXT,
  analyzed_at TEXT,

  FOREIGN KEY (source_id) REFERENCES sources(id)
);

-- Extracted themes
CREATE TABLE themes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  color TEXT
);

-- Feedback-Theme mapping
CREATE TABLE feedback_themes (
  feedback_id TEXT,
  theme_id TEXT,
  confidence REAL,
  PRIMARY KEY (feedback_id, theme_id)
);

-- Feature requests extracted
CREATE TABLE feature_requests (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  priority_score REAL,
  mention_count INTEGER DEFAULT 1,
  status TEXT DEFAULT 'open',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
```

## AI Models (Workers AI)

| Task              | Model                                   | Input           | Output                    |
| ----------------- | --------------------------------------- | --------------- | ------------------------- |
| Sentiment         | `@cf/huggingface/distilbert-sst-2-int8` | feedback text   | positive/negative + score |
| Summarization     | `@cf/meta/llama-3.1-8b-instruct`        | feedback text   | one-line summary          |
| Theme Extraction  | `@cf/meta/llama-3.1-8b-instruct`        | feedback text   | JSON array of themes      |
| Urgency Detection | `@cf/meta/llama-3.1-8b-instruct`        | feedback text   | critical/high/medium/low  |
| Embeddings        | `@cf/baai/bge-base-en-v1.5`             | feedback text   | 768-dim vector            |
| Bulk Insights     | `@cf/meta/llama-3.1-8b-instruct`        | aggregated data | summary paragraph         |

---

# Frontend Requirements

## Design Principles

1. **API-First:** All data fetched via REST API (easy to swap to React later)
2. **Component-Based HTML:** Modular sections that map to React components
3. **CSS Variables:** Theming via CSS custom properties
4. **Vanilla JS with Modules:** ES6 modules, easily portable to React hooks
5. **Progressive Enhancement:** Works without JS, enhanced with JS

## Pages/Views

### 1. Dashboard (Home)

- **Header:** Logo, date range selector, refresh button
- **Metrics Row:** Total feedback, avg sentiment, top theme, urgent items count
- **AI Summary Card:** Daily/weekly summary generated by AI
- **Recent Feedback:** Latest 10 items with quick sentiment badges
- **Theme Distribution:** Bar chart of top themes

### 2. Feedback List

- **Filters Sidebar:** Source, sentiment, urgency, date range, theme
- **Feedback Cards:** Content preview, source badge, sentiment indicator, timestamp
- **Pagination:** Load more / infinite scroll

### 3. Feedback Detail

- **Full Content:** Complete feedback text
- **Analysis Panel:** Sentiment, urgency, themes, AI summary
- **Similar Feedback:** Semantically related items
- **Actions:** Re-analyze, add to feature request

### 4. Insights

- **Summary Tab:** AI-generated insights with key takeaways
- **Themes Tab:** Theme breakdown with drill-down
- **Priorities Tab:** Feature request prioritization
- **Trends Tab:** Sentiment over time chart

### 5. Search

- **Search Bar:** Natural language query input
- **Results:** Semantically ranked feedback cards
- **Filters:** Refine by source, date, sentiment

## Component Structure (HTML → React mapping)

```
src/
├── public/
│   ├── index.html          → App.tsx
│   ├── css/
│   │   ├── variables.css   → theme.ts
│   │   ├── components.css  → component styles
│   │   └── layout.css      → layout styles
│   └── js/
│       ├── api.js          → hooks/useApi.ts
│       ├── components/
│       │   ├── FeedbackCard.js    → components/FeedbackCard.tsx
│       │   ├── SentimentBadge.js  → components/SentimentBadge.tsx
│       │   ├── ThemeTag.js        → components/ThemeTag.tsx
│       │   ├── InsightsSummary.js → components/InsightsSummary.tsx
│       │   └── SearchBar.js       → components/SearchBar.tsx
│       ├── pages/
│       │   ├── dashboard.js       → pages/Dashboard.tsx
│       │   ├── feedback-list.js   → pages/FeedbackList.tsx
│       │   └── insights.js        → pages/Insights.tsx
│       └── main.js                → main.tsx
```

---

# Integration Requirements

## Data Flow

1. **Ingest:** Mock data loaded via `/api/feedback/bulk` endpoint
2. **Analyze:** Each feedback item processed by Workers AI pipeline
3. **Embed:** Vector embeddings generated and stored in Vectorize
4. **Cache:** Summaries and aggregations cached in KV
5. **Serve:** Frontend fetches via REST API

## API Response Formats

### Feedback Item

```json
{
  "id": "fb_001",
  "source": { "id": "discord", "name": "Discord", "icon": "💬" },
  "content": "The audio quality in the new version is amazing...",
  "author_name": "research_guru",
  "created_at": "2026-01-19T14:30:00Z",
  "analysis": {
    "sentiment": "positive",
    "sentiment_score": 0.92,
    "urgency": "low",
    "summary": "Positive feedback about improved audio quality",
    "themes": ["audio-quality", "new-features"]
  }
}
```

### Insights Summary

```json
{
  "period": { "start": "2026-01-13", "end": "2026-01-20" },
  "total_feedback": 127,
  "sentiment_breakdown": { "positive": 45, "neutral": 52, "negative": 30 },
  "top_themes": [
    { "name": "audio-quality", "count": 34, "sentiment_avg": 0.7 },
    { "name": "export-features", "count": 28, "sentiment_avg": -0.3 }
  ],
  "ai_summary": "This week saw generally positive reception of the new audio features...",
  "urgent_items": 8,
  "feature_requests": [
    { "title": "PDF export", "mentions": 15, "priority_score": 0.89 }
  ]
}
```

## Caching Strategy (KV)

| Key Pattern                | TTL     | Content              |
| -------------------------- | ------- | -------------------- |
| `summary:daily:YYYY-MM-DD` | 1 hour  | Daily AI summary     |
| `summary:weekly:YYYY-WW`   | 6 hours | Weekly summary       |
| `themes:top:10`            | 30 min  | Top 10 themes        |
| `sentiment:trend:7d`       | 1 hour  | 7-day sentiment data |

## Error Handling

- All API errors return `{ error: string, code: string }`
- Frontend shows toast notifications for errors
- Retry logic for AI analysis failures

---

# Success Metrics (Demo)

1. ✅ Can ingest 25+ mock feedback items
2. ✅ AI analysis completes for all items
3. ✅ Semantic search returns relevant results
4. ✅ Dashboard shows meaningful summary
5. ✅ Theme extraction identifies 5+ distinct themes
6. ✅ Priority scoring ranks feature requests logically

---

# Timeline

| Phase | Deliverable                                 | Time   |
| ----- | ------------------------------------------- | ------ |
| 1     | Project setup, D1 schema, mock data         | 30 min |
| 2     | API endpoints (CRUD, analysis)              | 45 min |
| 3     | AI integration (sentiment, themes, summary) | 30 min |
| 4     | Vectorize setup, semantic search            | 20 min |
| 5     | Frontend HTML dashboard                     | 45 min |
| 6     | Testing & polish                            | 30 min |

**Total:** ~3.5 hours

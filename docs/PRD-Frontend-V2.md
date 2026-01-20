# Feedback Pulse v2 - Frontend PRD

## Overview

**Version:** 2.0  
**Document Type:** Frontend Product Requirements  
**Framework:** React 18 + TypeScript + Tailwind CSS  
**Design Philosophy:** PM Cockpit with Dual Operating Modes

---

## Executive Summary

This PRD outlines the complete frontend redesign of Feedback Pulse, transforming it from a passive dashboard into an intelligent PM cockpit. The redesign introduces two distinct operating modes:

1. **Newspaper Mode (Autopilot)** — Interactive feed for browsing, discovering patterns, and clipping insights
2. **DDx Mode (Differential Diagnosis)** — Drafting table with investigative tools for deep analysis

The goal is to keep the PM in the driver's seat, providing not just aggregated data but actionable insights and a workspace for product diagnosis.

---

## Core Metaphors

### 📰 Newspaper Mode (Autopilot)

Think of this as reading an **interactive newspaper** about your product:

- **Browse & Discover:** Wander through the feed, see what's interesting
- **Spot Patterns:** Notice what's odd, what's trending, what's changing
- **Get the Pulse:** Understand overall product health at a glance
- **Clip & Save:** Select interesting items to investigate later in DDx mode

The PM is a reader, scanning headlines, diving into articles that catch their eye, and clipping pieces for deeper analysis.

### 🔬 DDx Mode (Differential Diagnosis)

Think of this as a **drafting table** for product diagnosis:

- **Workspace:** Your clips, notes, and investigation threads
- **Tools:** Specialized instruments for deep analysis
- **Synthesis:** Connect dots, find root causes, derive actionables
- **Output:** Clear diagnosis with evidence and recommendations

The PM is Dr. House — questioning assumptions, exploring gaps, and synthesizing evidence into actionable insights. DDx focuses on four diagnostic areas:

| Area             | Question                      | Output                                |
| ---------------- | ----------------------------- | ------------------------------------- |
| **Sentiment**    | How do users _feel_ about X?  | Emotion map, trend analysis           |
| **Gaps**         | What's _missing_ or unspoken? | Silent features, absent praise        |
| **Improvements** | What do users _want better_?  | Enhancement requests, friction points |
| **Fixes**        | What's _broken_ right now?    | Bugs, critical issues, regressions    |

---

## Design System

### Brand Identity

| Element         | Value                                     |
| --------------- | ----------------------------------------- |
| Primary Color   | `#6366F1` (Indigo 500)                    |
| Secondary Color | `#10B981` (Emerald 500)                   |
| Accent Color    | `#F59E0B` (Amber 500)                     |
| Danger Color    | `#EF4444` (Red 500)                       |
| Background      | `#0F172A` (Slate 900) — Dark mode default |
| Surface         | `#1E293B` (Slate 800)                     |
| Text Primary    | `#F8FAFC` (Slate 50)                      |
| Text Secondary  | `#94A3B8` (Slate 400)                     |

### Typography

| Element     | Specification                                      |
| ----------- | -------------------------------------------------- |
| Font Family | `Inter` (primary), `JetBrains Mono` (code/numbers) |
| Heading 1   | 28px / Bold / -0.02em tracking                     |
| Heading 2   | 22px / Semibold                                    |
| Heading 3   | 18px / Semibold                                    |
| Body        | 14px / Regular                                     |
| Caption     | 12px / Medium                                      |

### Spacing & Layout

- **Base Unit:** 4px
- **Container Max Width:** 1440px
- **Sidebar Width:** 240px (collapsed: 64px)
- **Content Padding:** 24px
- **Card Border Radius:** 12px
- **Component Gap:** 16px (default)

### Component Styling Principles

1. **Glass Morphism:** Subtle backdrop blur on elevated surfaces
2. **Soft Shadows:** `shadow-lg shadow-black/20`
3. **Micro-interactions:** Hover states with 150ms transitions
4. **Status Indicators:** Consistent color coding across modes
5. **Progressive Disclosure:** Information revealed on interaction

---

## Application Architecture

### Tech Stack

| Layer            | Technology                   |
| ---------------- | ---------------------------- |
| Framework        | React 18                     |
| Language         | TypeScript                   |
| Styling          | Tailwind CSS 3.4             |
| State Management | Zustand                      |
| Data Fetching    | TanStack Query (React Query) |
| Routing          | React Router v6              |
| Icons            | Lucide React                 |
| Charts           | Recharts                     |
| Build Tool       | Vite                         |

### Folder Structure

```
src/
├── main.tsx                    # Entry point
├── App.tsx                     # Root component with routing
├── index.css                   # Tailwind imports + custom styles
│
├── components/
│   ├── ui/                     # Base UI primitives
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Tabs.tsx
│   │   ├── Toast.tsx
│   │   └── Skeleton.tsx
│   │
│   ├── layout/                 # Structural components
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── ModeToggle.tsx
│   │   └── PageContainer.tsx
│   │
│   ├── feedback/               # Feedback-related components
│   │   ├── FeedbackCard.tsx
│   │   ├── FeedbackList.tsx
│   │   ├── FeedbackDetail.tsx
│   │   ├── SentimentBadge.tsx
│   │   ├── UrgencyIndicator.tsx
│   │   └── ThemeTag.tsx
│   │
│   ├── insights/               # Insights components
│   │   ├── MetricCard.tsx
│   │   ├── SummaryCard.tsx
│   │   ├── ThemeChart.tsx
│   │   ├── SentimentTrend.tsx
│   │   ├── PriorityList.tsx
│   │   └── AlertCard.tsx
│   │
│   └── investigation/          # Locked-in mode components
│       ├── ChatInterface.tsx
│       ├── ChatMessage.tsx
│       ├── SuggestionChips.tsx
│       ├── EvidencePanel.tsx
│       ├── GapAnalysisCard.tsx
│       └── InvestigationHistory.tsx
│
├── pages/
│   ├── Dashboard.tsx           # Autopilot home
│   ├── FeedbackList.tsx        # All feedback with filters
│   ├── Insights.tsx            # Deep analytics
│   ├── Search.tsx              # Semantic search
│   └── Investigation.tsx       # Locked-in mode interface
│
├── hooks/
│   ├── useApi.ts               # API wrapper
│   ├── useFeedback.ts          # Feedback queries
│   ├── useInsights.ts          # Insights queries
│   ├── useInvestigation.ts     # Chat/investigation state
│   └── useMode.ts              # Mode state (autopilot/locked-in)
│
├── stores/
│   ├── modeStore.ts            # Zustand store for mode
│   ├── investigationStore.ts   # Investigation session state
│   └── notificationStore.ts    # Alerts & notifications
│
├── lib/
│   ├── api.ts                  # API client
│   ├── utils.ts                # Helper functions
│   └── constants.ts            # App constants
│
└── types/
    ├── feedback.ts             # Feedback types
    ├── insights.ts             # Insights types
    └── investigation.ts        # Investigation types
```

---

## Mode System

### Mode Toggle Component

**Location:** Fixed in header, always visible  
**Design:** Pill-shaped toggle with animated transition

```
┌─────────────────────────────────────────────────────────────────┐
│  🧭 Feedback Pulse              [📰 Newspaper | 🔬 DDx]        │
└─────────────────────────────────────────────────────────────────┘
```

**Behavior:**

- Mode persists to localStorage
- Switching mode triggers subtle UI transition (fade + scale)
- Navigation items update based on mode
- Color accent shifts: Indigo (Newspaper) → Amber (DDx)
- Clips badge shows count of saved items

### Mode-Specific Navigation

| Mode      | Navigation Items                                |
| --------- | ----------------------------------------------- |
| Newspaper | Feed, Themes, Sources, Search, 📎 Clips (count) |
| DDx       | Workbench, Tools, Clips, Sessions, Export       |

---

## Newspaper Mode (Autopilot)

### Purpose

Interactive feed for browsing and discovery. The PM reads the "newspaper" to understand the overall pulse, spot patterns, and clip interesting items for deeper investigation.

### Visual Identity

- **Accent Color:** Indigo (`#6366F1`)
- **Layout:** Feed-based, card-heavy, scannable
- **Typography:** Editorial feel with clear hierarchy

### Pages & Components

#### 1. The Feed (Home)

**Concept:** A curated, scrollable feed of what's happening — like a personalized newspaper front page.

**Layout:** Single column feed with sidebar for quick stats

```
┌─────────────────────────────────────────────────────────────────┐
│  📰 Today's Pulse  •  January 20, 2026  •  [Refresh]           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────┐ ┌─────────────────────────┐
│                                     │ │  📊 Quick Stats         │
│  ┌─────────────────────────────────┐│ │                         │
│  │ 📌 HEADLINE STORY               ││ │  127 feedback items     │
│  │                                 ││ │  ↑12% vs last week      │
│  │ "Export issues dominating       ││ │                         │
│  │  feedback this week"            ││ │  Sentiment: +0.34 😊    │
│  │                                 ││ │  ↑0.12 improvement      │
│  │  28 mentions • -0.4 sentiment   ││ │                         │
│  │  [📎 Clip] [Dive into DDx →]   ││ │  Urgent: 8 items 🔥     │
│  └─────────────────────────────────┘│ │  3 critical             │
│                                     │ │                         │
│  ┌─────────────────────────────────┐│ ├─────────────────────────┤
│  │ 🔥 TRENDING UP                  ││ │  📎 My Clips (3)        │
│  │                                 ││ │                         │
│  │ • mobile-app +340% mentions     ││ │  • Export issues        │
│  │ • pricing +120% mentions        ││ │  • Mobile complaints    │
│  │                                 ││ │  • Audio praise         │
│  │ [📎 Clip]                       ││ │                         │
│  └─────────────────────────────────┘│ │  [Open DDx →]           │
│                                     │ └─────────────────────────┘
│  ┌─────────────────────────────────┐│
│  │ 📉 COOLING DOWN                 ││
│  │                                 ││
│  │ • audio-quality -45% mentions   ││
│  │   (was hot last week)           ││
│  │                                 ││
│  │ [📎 Clip]                       ││
│  └─────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │ 🚨 ANOMALY DETECTED             ││
│  │                                 ││
│  │ Sudden spike in negative        ││
│  │ sentiment around "sync" feature ││
│  │ Started 6 hours ago             ││
│  │                                 ││
│  │ [📎 Clip] [View Feedback]       ││
│  └─────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │ 💬 FRESH VOICES                 ││
│  │                                 ││
│  │ [FeedbackCard - compact]        ││
│  │ [FeedbackCard - compact]        ││
│  │ [FeedbackCard - compact]        ││
│  │                                 ││
│  │ [View All Feedback →]           ││
│  └─────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │ 📊 SENTIMENT MAP                ││
│  │                                 ││
│  │ [Treemap or heatmap showing     ││
│  │  themes by volume and sentiment]││
│  │                                 ││
│  │ Click any theme to explore      ││
│  └─────────────────────────────────┘│
│                                     │
│  ┌─────────────────────────────────┐│
│  │ 📈 WEEKLY TREND                 ││
│  │                                 ││
│  │ [Sparkline chart - 7 days]      ││
│  │                                 ││
│  └─────────────────────────────────┘│
└─────────────────────────────────────┘
```

**Feed Story Types:**

| Story Type       | Icon | Content                            |
| ---------------- | ---- | ---------------------------------- |
| Headline         | 📌   | AI-generated lead story of the day |
| Trending Up      | 🔥   | Themes gaining momentum            |
| Cooling Down     | 📉   | Themes losing momentum             |
| Anomaly          | 🚨   | Unusual patterns detected          |
| Fresh Voices     | 💬   | Latest feedback items              |
| Sentiment Map    | 📊   | Visual theme overview              |
| Weekly Trend     | 📈   | Time-series snapshot               |
| Source Spotlight | 📡   | Notable source activity            |

**Clip Action:**
Every story card has a `[📎 Clip]` button that:

1. Saves the item to the Clips collection
2. Shows brief toast confirmation
3. Updates clip count in sidebar
4. Item becomes available in DDx workbench

#### 2. All Feedback

**Same as before** but with clip action on each card:

```
┌────────────────┐ ┌──────────────────────────────────────────────┐
│  Filters       │ │  ┌──────────────────────────────────────────┐│
│                │ │  │ [FeedbackCard]                 [📎 Clip] ││
│  Source        │ │  └──────────────────────────────────────────┘│
│  ☑ Discord     │ │                                              │
│  ...           │ │  ┌──────────────────────────────────────────┐│
│                │ │  │ [FeedbackCard]                 [📎 Clip] ││
│  [Multi-Clip]  │ │  └──────────────────────────────────────────┘│
│  Select items  │ │                                              │
│  to clip       │ │                                              │
└────────────────┘ └──────────────────────────────────────────────┘
```

**Multi-select mode** allows clipping multiple items at once.

#### 3. Theme Explorer

Interactive exploration of themes:

```
┌─────────────────────────────────────────────────────────────────┐
│  🏷️ Theme Explorer                                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [Bubble Chart: Themes sized by volume, colored by sentiment]  │
│                                                                 │
│  Click any bubble to see details                                │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  Selected: export-features                                      │
│                                                                 │
│  📊 28 mentions  •  😞 -0.3 sentiment  •  🔥 trending up       │
│                                                                 │
│  Related themes: pdf-export, mobile-app, sharing                │
│                                                                 │
│  [📎 Clip Theme] [View Feedback] [Investigate in DDx →]        │
└─────────────────────────────────────────────────────────────────┘
```

#### 4. Search

Semantic search with clip integration:

```
┌─────────────────────────────────────────────────────────────────┐
│  🔍 "users frustrated with exporting on mobile"                │
└─────────────────────────────────────────────────────────────────┘
│                                                                 │
│  Found 12 related items  [📎 Clip All Results]                 │
│                                                                 │
│  [FeedbackCard] — Score: 0.94  [📎]                            │
│  [FeedbackCard] — Score: 0.87  [📎]                            │
│  [FeedbackCard] — Score: 0.82  [📎]                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## DDx Mode (Differential Diagnosis)

### Purpose

Workbench for deep investigation. The PM brings clips from the newspaper and uses specialized tools to diagnose product issues, find root causes, and derive actionable insights.

### Visual Identity

- **Accent Color:** Amber (`#F59E0B`)
- **Background:** Slightly deeper (Slate 950)
- **Layout:** Workspace with panels, tools, and canvas
- **Typography:** Technical, precise

### The DDx Workbench

**Concept:** A drafting table with your clips pinned to one side, tools in a toolbar, and a canvas for investigation.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  🔬 DDx Workbench  •  Session: "Export Issues Investigation"  •  [New] [Save]│
├───────────────────┬─────────────────────────────────────────┬───────────────┤
│                   │                                         │               │
│  📎 MY CLIPS (5)  │  🔧 TOOLS                               │  📋 FINDINGS  │
│                   │                                         │               │
│  ┌───────────────┐│  [🎭 Sentiment]  [🕳️ Gaps]              │  Your notes   │
│  │ Export issues ││  [✨ Improvements] [🔧 Fixes]           │  and findings │
│  │ 28 items      ││  [🔗 Correlate] [📊 Compare]            │  appear here  │
│  │ [Use] [×]     ││  [🔍 Deep Search] [💬 Ask AI]           │               │
│  └───────────────┘│                                         │  ────────────│
│                   │─────────────────────────────────────────│               │
│  ┌───────────────┐│                                         │  Finding #1:  │
│  │ Mobile comp.  ││  🎭 SENTIMENT DRILL-DOWN                │  PDF export   │
│  │ 12 items      ││                                         │  on mobile is │
│  │ [Use] [×]     ││  Analyzing: Export issues (28 items)    │  the root     │
│  └───────────────┘│                                         │  cause        │
│                   ││  Overall: 😞 -0.42 sentiment            │               │
│  ┌───────────────┐│                                         │  [📤 Export]  │
│  │ Audio praise  ││  Breakdown by sub-theme:                │               │
│  │ 8 items       ││  ┌─────────────────────────────────────┐│               │
│  │ [Use] [×]     ││  │ pdf-export     ████████░░ -0.7  18  ││               │
│  └───────────────┘│  │ csv-export     ███░░░░░░░ -0.2   5  ││               │
│                   │  │ share-link     ██░░░░░░░░ +0.3   3  ││               │
│  ───────────────  │  │ image-export   █░░░░░░░░░ -0.1   2  ││               │
│                   │  └─────────────────────────────────────┘│               │
│  [+ Add from     │                                         │               │
│   Newspaper]     │  By source:                              │               │
│                   │  Discord: -0.5 • GitHub: -0.6 • Twitter:│               │
│                   │                                         │               │
│                   │  Timeline:                               │               │
│                   │  [Sentiment trend chart for this theme] │               │
│                   │                                         │               │
│                   │  💡 Insight: "PDF export sentiment      │               │
│                   │     crashed after v2.3 release"         │               │
│                   │                                         │               │
│                   │  [📎 Add to Findings] [🔍 Go Deeper]    │               │
│                   │                                         │               │
└───────────────────┴─────────────────────────────────────────┴───────────────┘
```

### DDx Tools

The PM's investigative toolkit — each tool answers different diagnostic questions:

#### 🎭 Sentiment Drill-Down

**Purpose:** Understand _how_ users feel about a topic

**Capabilities:**

- Break down sentiment by sub-themes
- Compare sentiment across sources
- Show sentiment timeline
- Identify sentiment drivers (what words correlate with negative/positive)

**Input:** Clips or theme selection  
**Output:** Sentiment breakdown with visualizations

```
┌─────────────────────────────────────────────────────────────────┐
│  🎭 Sentiment Drill-Down                                        │
│                                                                 │
│  Analyzing: [export-features] + [3 clips]                       │
│                                                                 │
│  Overall Sentiment: -0.42 😞                                    │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  Sentiment by Sub-theme                                     ││
│  │  pdf-export      ████████░░░░ -0.71  (18 items)            ││
│  │  mobile-export   ██████░░░░░░ -0.45  (8 items)             ││
│  │  csv-export      ████░░░░░░░░ -0.21  (5 items)             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  Negative Drivers (words associated with 😞)                ││
│  │  "broken" (12x) • "slow" (9x) • "crash" (7x) • "stuck" (5x)││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  Timeline: [Chart showing sentiment over last 30 days]     ││
│  │  📍 Sentiment dropped after Jan 15 release                 ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  [📎 Save Finding] [View Raw Feedback] [Compare to Baseline]   │
└─────────────────────────────────────────────────────────────────┘
```

#### 🕳️ Gap Finder

**Purpose:** Discover what's _missing_ or suspiciously absent

**Capabilities:**

- Compare current themes vs historical baseline
- Identify silent features (no feedback = concerning?)
- Find absent praise (features that should be praised but aren't)
- Detect user segments that went quiet

**Input:** Time period, optional theme filter  
**Output:** Gap analysis with hypotheses

```
┌─────────────────────────────────────────────────────────────────┐
│  🕳️ Gap Finder                                                  │
│                                                                 │
│  Comparing: Last 7 days vs Previous 30 days                     │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  📉 DECLINING MENTIONS                                      ││
│  │                                                             ││
│  │  • mobile-app: 34 → 12 mentions (-65%)                     ││
│  │    Hypothesis: Users may have given up on mobile           ││
│  │                                                             ││
│  │  • onboarding: 15 → 2 mentions (-87%)                      ││
│  │    Hypothesis: New user acquisition slowed?                ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  🤫 CONSPICUOUS SILENCE                                     ││
│  │                                                             ││
│  │  • pricing: 0 positive mentions despite new pricing page   ││
│  │  • collaboration: Launched 2 weeks ago, only 3 mentions    ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  👻 QUIET SEGMENTS                                          ││
│  │                                                             ││
│  │  • Power users (5+ feedback history): 80% drop in activity ││
│  │  • Enterprise accounts: No feedback in 14 days             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  [📎 Save Finding] [Investigate Segment] [Set Alert]           │
└─────────────────────────────────────────────────────────────────┘
```

#### ✨ Improvement Extractor

**Purpose:** Surface what users _want better_

**Capabilities:**

- Extract enhancement requests from feedback
- Cluster similar improvement asks
- Score by frequency and sentiment intensity
- Link to original feedback

**Input:** Clips or all feedback  
**Output:** Ranked improvement requests

```
┌─────────────────────────────────────────────────────────────────┐
│  ✨ Improvement Extractor                                       │
│                                                                 │
│  Analyzing: All feedback (127 items)                            │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  #1  "Faster PDF export"                      Score: 0.89  ││
│  │      15 mentions • Sources: Discord (8), GitHub (5), X (2) ││
│  │      "Export takes forever" "PDF generation is so slow"    ││
│  │      [View All] [📎 Clip]                                  ││
│  ├─────────────────────────────────────────────────────────────┤│
│  │  #2  "Mobile app improvements"                Score: 0.76  ││
│  │      12 mentions • Sources: App Store (7), Discord (5)     ││
│  │      "App crashes" "Mobile version is unusable"            ││
│  │      [View All] [📎 Clip]                                  ││
│  ├─────────────────────────────────────────────────────────────┤│
│  │  #3  "Better collaboration features"          Score: 0.65  ││
│  │      8 mentions • Sources: GitHub (5), Discord (3)         ││
│  │      "Need real-time collab" "Sharing is clunky"           ││
│  │      [View All] [📎 Clip]                                  ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  [Export List] [Create Feature Requests] [📎 Save All]         │
└─────────────────────────────────────────────────────────────────┘
```

#### 🔧 Fix Finder

**Purpose:** Identify what's _broken_ and needs immediate attention

**Capabilities:**

- Filter for bug reports and issues
- Prioritize by urgency and user impact
- Track regression patterns (new issues after releases)
- Link related bugs

**Input:** Urgency filter, time range  
**Output:** Prioritized fix list

```
┌─────────────────────────────────────────────────────────────────┐
│  🔧 Fix Finder                                                  │
│                                                                 │
│  Filter: [All Urgency ▾] [Last 7 days ▾]                       │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  🔴 CRITICAL (3)                                            ││
│  │                                                             ││
│  │  • "Export completely broken on iOS Safari"                ││
│  │    Reported: 6 hours ago • Source: App Store               ││
│  │    Mentions: 5 users • [View] [📎 Clip]                    ││
│  │                                                             ││
│  │  • "Data loss when saving large notebooks"                 ││
│  │    Reported: 2 days ago • Source: GitHub                   ││
│  │    Mentions: 3 users • [View] [📎 Clip]                    ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  🟠 HIGH (8)                                                ││
│  │  ... (collapsed)                                           ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  📍 REGRESSION ALERT                                        ││
│  │                                                             ││
│  │  3 new issues emerged after v2.3 release (Jan 15)          ││
│  │  [View Release Impact]                                     ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  [Export to Jira] [Create Bug Report] [📎 Save All]            │
└─────────────────────────────────────────────────────────────────┘
```

#### 🔗 Correlator

**Purpose:** Find relationships between themes, sources, and time

**Capabilities:**

- Theme co-occurrence analysis
- Source correlation (which sources talk about what)
- Temporal correlation (what happened together)

```
┌─────────────────────────────────────────────────────────────────┐
│  🔗 Correlator                                                  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  Theme Co-occurrence Network                                ││
│  │                                                             ││
│  │        [mobile-app]───────[export-features]                ││
│  │              │                   │                          ││
│  │              │                   │                          ││
│  │         [crashes]           [pdf-export]                   ││
│  │                                                             ││
│  │  Users mentioning mobile often also mention export issues  ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  Correlation: mobile-app ↔ export-features: 0.73              │
│  Insight: "Mobile export is the intersection problem"          │
│                                                                 │
│  [📎 Save Finding]                                              │
└─────────────────────────────────────────────────────────────────┘
```

#### 📊 Comparator

**Purpose:** Compare segments, periods, or sources

**Capabilities:**

- Before/after analysis
- Source vs source sentiment
- Theme vs theme comparison

```
┌─────────────────────────────────────────────────────────────────┐
│  📊 Comparator                                                  │
│                                                                 │
│  Compare: [Jan 1-14] vs [Jan 15-20]                            │
│           (Before v2.3)    (After v2.3)                        │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  Metric           Before      After       Change           ││
│  │  ─────────────────────────────────────────────────────────  ││
│  │  Total feedback   67          60          -10%             ││
│  │  Sentiment        +0.21       -0.15       ⚠️ -0.36         ││
│  │  Urgency (avg)    0.3         0.6         ⚠️ +100%         ││
│  │  Export mentions  8           20          ⚠️ +150%         ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  💡 Insight: "v2.3 release correlated with sentiment drop      │
│     and surge in export-related complaints"                     │
│                                                                 │
│  [📎 Save Finding] [View Detailed Breakdown]                   │
└─────────────────────────────────────────────────────────────────┘
```

#### 💬 Ask AI (Conversational)

**Purpose:** Free-form questions when structured tools aren't enough

**Capabilities:**

- Natural language queries
- Contextual to current clips and findings
- Can reference previous investigation

```
┌─────────────────────────────────────────────────────────────────┐
│  💬 Ask AI                                                      │
│                                                                 │
│  Context: 5 clips loaded, 2 findings saved                     │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 👤 "What would a skeptic say about our mobile strategy?"   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 🤖 Based on the feedback, a skeptic might argue:           ││
│  │                                                             ││
│  │ 1. Mobile users have largely given up - mentions dropped   ││
│  │    65% suggesting learned helplessness                     ││
│  │                                                             ││
│  │ 2. The "improvements" in v2.3 broke more than they fixed  ││
│  │    - export issues spiked post-release                     ││
│  │                                                             ││
│  │ 3. Power users are silent - they may have churned          ││
│  │                                                             ││
│  │ Counter-evidence exists for point 2: audio quality         ││
│  │ sentiment improved significantly.                          ││
│  │                                                             ││
│  │ [See Evidence] [Challenge This] [📎 Save]                  ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ 💬 Ask a follow-up...                               [Send] ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  Suggestions:                                                   │
│  [Compare to competitor sentiment] [Find the churned users]    │
│  [What's the counter-argument?] [Summarize for stakeholders]   │
└─────────────────────────────────────────────────────────────────┘
```

### DDx Components

#### `Workbench.tsx`

Main DDx container with three-panel layout:

- Left: Clips panel
- Center: Active tool canvas
- Right: Findings panel

#### `ClipsPanel.tsx`

- List of clipped items from Newspaper
- Each clip shows: name, count, sentiment preview
- Actions: Use in tool, Remove, Add notes

#### `ToolSelector.tsx`

- Grid or toolbar of available tools
- Each tool is a card/button with icon and name
- Active tool highlighted

#### `ToolCanvas.tsx`

- Renders active tool output
- Adapts to each tool's unique visualization
- Standard actions: Save Finding, Go Deeper, Export

#### `FindingsPanel.tsx`

- Session notes and saved insights
- Markdown support for notes
- Link findings to evidence (clips/feedback)
- Export session findings

#### `SessionManager.tsx`

- Create/load/save sessions
- Session naming and tagging
- Session history list

### DDx Sessions (Stored in KV)

```json
{
  "session_id": "ddx_abc123",
  "title": "Export Issues Investigation",
  "created_at": "2026-01-20T10:00:00Z",
  "updated_at": "2026-01-20T11:30:00Z",
  "clips": [
    {
      "id": "clip_001",
      "type": "theme",
      "name": "export-features",
      "item_count": 28,
      "sentiment": -0.42,
      "clipped_at": "2026-01-20T10:05:00Z"
    },
    {
      "id": "clip_002",
      "type": "feedback_set",
      "name": "Mobile complaints",
      "item_ids": ["fb_042", "fb_078", "fb_091"],
      "clipped_at": "2026-01-20T10:12:00Z"
    }
  ],
  "tool_history": [
    {
      "tool": "sentiment_drilldown",
      "input": { "clip_ids": ["clip_001"] },
      "output_summary": "PDF export driving negative sentiment",
      "timestamp": "2026-01-20T10:20:00Z"
    }
  ],
  "findings": [
    {
      "id": "finding_001",
      "title": "PDF export on mobile is root cause",
      "content": "73% of negative sentiment tied to PDF export on mobile devices...",
      "evidence": ["clip_001", "fb_042"],
      "created_at": "2026-01-20T10:45:00Z"
    }
  ],
  "ai_conversation": [
    {
      "role": "user",
      "content": "What would a skeptic say?",
      "timestamp": "..."
    },
    {
      "role": "assistant",
      "content": "Based on the feedback...",
      "timestamp": "..."
    }
  ],
  "status": "active"
}
```

---

## Backend API Requirements

### Existing Endpoints (No Changes Required)

| Endpoint                            | Purpose             | Used In                       |
| ----------------------------------- | ------------------- | ----------------------------- |
| `GET /api/feedback`                 | List with filters   | Feedback List, Evidence Panel |
| `GET /api/feedback/:id`             | Single item detail  | Feedback Detail               |
| `GET /api/insights/summary`         | AI summary          | Morning Brief                 |
| `GET /api/insights/themes`          | Theme breakdown     | Theme Charts                  |
| `GET /api/insights/priorities`      | Feature ranking     | Priorities Tab                |
| `GET /api/insights/sentiment-trend` | Sentiment over time | Trend Charts                  |
| `GET /api/insights/sources`         | Source breakdown    | Sources Tab                   |
| `GET /api/search`                   | Semantic search     | Search Page                   |
| `POST /api/analyze/batch`           | Batch analysis      | Admin action                  |

### New Endpoints Required

#### 1. Clips Management

```
POST /api/clips
```

**Purpose:** Save a clip from Newspaper mode

**Request:**

```json
{
  "type": "theme" | "feedback" | "feedback_set" | "story",
  "name": "Export issues",
  "data": {
    "theme_id": "export-features",
    "item_ids": ["fb_042", "fb_078"],
    "story_type": "anomaly"
  }
}
```

**Response:**

```json
{
  "clip_id": "clip_001",
  "created_at": "2026-01-20T10:00:00Z"
}
```

```
GET /api/clips
```

**Purpose:** List all user clips

```
DELETE /api/clips/:id
```

**Purpose:** Remove a clip

---

#### 2. DDx Tools API

```
POST /api/ddx/sentiment
```

**Purpose:** Sentiment drill-down analysis

**Request:**

```json
{
  "clip_ids": ["clip_001"],
  "feedback_ids": ["fb_042", "fb_078"],
  "theme_ids": ["export-features"]
}
```

**Response:**

```json
{
  "overall_sentiment": -0.42,
  "breakdown": {
    "by_subtheme": [
      { "name": "pdf-export", "sentiment": -0.71, "count": 18 },
      { "name": "csv-export", "sentiment": -0.21, "count": 5 }
    ],
    "by_source": [
      { "source": "discord", "sentiment": -0.5, "count": 15 },
      { "source": "github", "sentiment": -0.6, "count": 10 }
    ],
    "negative_drivers": ["broken", "slow", "crash", "stuck"],
    "positive_drivers": ["works", "finally", "great"]
  },
  "timeline": [
    { "date": "2026-01-15", "sentiment": -0.2 },
    { "date": "2026-01-16", "sentiment": -0.5 },
    { "date": "2026-01-17", "sentiment": -0.6 }
  ],
  "ai_insight": "Sentiment dropped sharply after Jan 15 release"
}
```

---

```
POST /api/ddx/gaps
```

**Purpose:** Gap analysis - find what's missing

**Request:**

```json
{
  "current_period": { "days": 7 },
  "compare_period": { "days": 30 },
  "focus_themes": ["mobile-app"]
}
```

**Response:**

```json
{
  "declining_mentions": [
    {
      "theme": "mobile-app",
      "current": 12,
      "previous": 34,
      "change_percent": -65,
      "hypothesis": "Users may have given up on mobile"
    }
  ],
  "silent_features": [
    {
      "feature": "collaboration",
      "expected_mentions": 20,
      "actual_mentions": 3,
      "observation": "Launched 2 weeks ago, minimal feedback"
    }
  ],
  "quiet_segments": [
    {
      "segment": "power_users",
      "previous_activity": 45,
      "current_activity": 8,
      "change_percent": -82
    }
  ],
  "ai_synthesis": "Three notable gaps indicate potential user disengagement..."
}
```

---

```
POST /api/ddx/improvements
```

**Purpose:** Extract improvement requests

**Request:**

```json
{
  "clip_ids": ["clip_001"],
  "limit": 10
}
```

**Response:**

```json
{
  "improvements": [
    {
      "id": "imp_001",
      "title": "Faster PDF export",
      "description": "Users want PDF export to be faster",
      "mentions": 15,
      "score": 0.89,
      "sources": { "discord": 8, "github": 5, "twitter": 2 },
      "sample_quotes": ["Export takes forever", "PDF generation is so slow"],
      "feedback_ids": ["fb_042", "fb_078", "fb_091"]
    }
  ]
}
```

---

```
POST /api/ddx/fixes
```

**Purpose:** Find bugs and issues needing fixes

**Request:**

```json
{
  "urgency_filter": ["critical", "high"],
  "days": 7
}
```

**Response:**

```json
{
  "fixes": [
    {
      "id": "fix_001",
      "title": "Export broken on iOS Safari",
      "urgency": "critical",
      "urgency_score": 0.95,
      "reported_at": "2026-01-20T08:00:00Z",
      "source": "app_store",
      "mention_count": 5,
      "feedback_ids": ["fb_101", "fb_102"]
    }
  ],
  "regressions": [
    {
      "release": "v2.3",
      "release_date": "2026-01-15",
      "new_issues": 3,
      "themes": ["export-features", "mobile-app"]
    }
  ]
}
```

---

```
POST /api/ddx/correlate
```

**Purpose:** Find relationships between themes

**Request:**

```json
{
  "themes": ["mobile-app", "export-features"],
  "days": 30
}
```

**Response:**

```json
{
  "correlations": [
    {
      "theme_a": "mobile-app",
      "theme_b": "export-features",
      "correlation": 0.73,
      "co_occurrence_count": 18
    }
  ],
  "network": {
    "nodes": ["mobile-app", "export-features", "pdf-export", "crashes"],
    "edges": [
      { "source": "mobile-app", "target": "export-features", "weight": 0.73 },
      { "source": "mobile-app", "target": "crashes", "weight": 0.45 }
    ]
  },
  "ai_insight": "Mobile export is the intersection problem"
}
```

---

```
POST /api/ddx/compare
```

**Purpose:** Compare segments, periods, or sources

**Request:**

```json
{
  "compare_type": "time",
  "segments": [
    { "label": "Before v2.3", "start": "2026-01-01", "end": "2026-01-14" },
    { "label": "After v2.3", "start": "2026-01-15", "end": "2026-01-20" }
  ]
}
```

**Response:**

```json
{
  "comparison": {
    "segments": ["Before v2.3", "After v2.3"],
    "metrics": {
      "total_feedback": [67, 60],
      "sentiment_avg": [0.21, -0.15],
      "urgency_avg": [0.3, 0.6],
      "export_mentions": [8, 20]
    },
    "changes": {
      "sentiment_avg": { "delta": -0.36, "alert": true },
      "urgency_avg": { "delta": 0.3, "alert": true },
      "export_mentions": { "delta": 12, "percent": 150, "alert": true }
    }
  },
  "ai_insight": "v2.3 release correlated with sentiment drop and export complaints surge"
}
```

---

```
POST /api/ddx/ask
```

**Purpose:** Conversational AI for free-form questions

**Request:**

```json
{
  "session_id": "ddx_abc123",
  "question": "What would a skeptic say about our mobile strategy?",
  "context": {
    "clip_ids": ["clip_001", "clip_002"],
    "findings": ["finding_001"]
  }
}
```

**Response:**

```json
{
  "answer": "Based on the feedback, a skeptic might argue:\n\n1. Mobile users have largely given up...",
  "citations": [
    { "feedback_id": "fb_042", "quote": "Mobile is unusable" },
    { "feedback_id": "fb_078", "quote": "Gave up on mobile" }
  ],
  "counter_evidence": [
    { "feedback_id": "fb_091", "quote": "Audio works great on mobile" }
  ],
  "follow_up_suggestions": [
    "Compare to competitor sentiment",
    "Find the churned users",
    "What's the counter-argument?"
  ]
}
```

---

#### 3. Alerts (for Newspaper mode)

```
GET /api/insights/alerts
```

**Purpose:** Proactive anomaly detection

**Response:**

```json
{
  "alerts": [
    {
      "id": "alert_001",
      "type": "sentiment_spike",
      "severity": "high",
      "title": "Negative sentiment spike",
      "description": "Sentiment around export dropped 40% in 24h",
      "theme": "export-features",
      "created_at": "2026-01-20T08:30:00Z"
    },
    {
      "id": "alert_002",
      "type": "trending_theme",
      "severity": "medium",
      "title": "Theme trending up",
      "description": "mobile-app mentions up 340%",
      "theme": "mobile-app",
      "created_at": "2026-01-20T06:00:00Z"
    }
  ]
}
```

---

#### 4. Session Management (DDx)

```
POST /api/sessions
```

**Purpose:** Create new DDx session

```
GET /api/sessions
```

**Purpose:** List past DDx sessions

```
GET /api/sessions/:id
```

**Purpose:** Load full session with clips, tools used, findings

```
PUT /api/sessions/:id
```

**Purpose:** Update session (save findings, add clips)

```
DELETE /api/sessions/:id
```

**Purpose:** Archive/delete session

---

#### 5. Newspaper Stories

```
GET /api/newspaper/stories
```

**Purpose:** Get curated feed stories for Newspaper mode

**Query Params:** `date`, `limit`

**Response:**

```json
{
  "stories": [
    {
      "id": "story_001",
      "type": "headline",
      "title": "Export issues dominating feedback",
      "content": "28 mentions with -0.4 average sentiment...",
      "data": {
        "theme": "export-features",
        "mentions": 28,
        "sentiment": -0.4
      },
      "priority": 1
    },
    {
      "id": "story_002",
      "type": "trending_up",
      "title": "Rising: mobile-app",
      "content": "+340% mentions this week",
      "data": { "theme": "mobile-app", "change": 340 },
      "priority": 2
    },
    {
      "id": "story_003",
      "type": "anomaly",
      "title": "Unusual: sync sentiment dropped",
      "content": "Started 6 hours ago...",
      "priority": 3
    }
  ],
  "generated_at": "2026-01-20T09:00:00Z"
}
```

---

### Session Storage (KV)

**Key Pattern:** `session:{session_id}`  
**TTL:** 30 days (configurable)

Sessions are stored in Cloudflare KV to persist investigation state across browser sessions. This enables:

- Resume investigations later
- Share sessions with team members (future)
- Build investigation history for learning

---

## Application Architecture (Updated)

### Folder Structure

```
src/
├── main.tsx                    # Entry point
├── App.tsx                     # Root component with routing
├── index.css                   # Tailwind imports + custom styles
│
├── components/
│   ├── ui/                     # Base UI primitives
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Tabs.tsx
│   │   ├── Toast.tsx
│   │   └── Skeleton.tsx
│   │
│   ├── layout/                 # Structural components
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── ModeToggle.tsx
│   │   └── PageContainer.tsx
│   │
│   ├── feedback/               # Feedback-related components
│   │   ├── FeedbackCard.tsx
│   │   ├── FeedbackList.tsx
│   │   ├── FeedbackDetail.tsx
│   │   ├── SentimentBadge.tsx
│   │   ├── UrgencyIndicator.tsx
│   │   └── ThemeTag.tsx
│   │
│   ├── newspaper/              # Newspaper mode components
│   │   ├── StoryCard.tsx
│   │   ├── HeadlineStory.tsx
│   │   ├── TrendingStory.tsx
│   │   ├── AnomalyStory.tsx
│   │   ├── SentimentMap.tsx
│   │   ├── QuickStats.tsx
│   │   ├── ClipButton.tsx
│   │   └── ClipsPanel.tsx
│   │
│   ├── ddx/                    # DDx mode components
│   │   ├── Workbench.tsx
│   │   ├── ClipsPanel.tsx
│   │   ├── ToolSelector.tsx
│   │   ├── ToolCanvas.tsx
│   │   ├── FindingsPanel.tsx
│   │   ├── SessionManager.tsx
│   │   ├── tools/
│   │   │   ├── SentimentDrilldown.tsx
│   │   │   ├── GapFinder.tsx
│   │   │   ├── ImprovementExtractor.tsx
│   │   │   ├── FixFinder.tsx
│   │   │   ├── Correlator.tsx
│   │   │   ├── Comparator.tsx
│   │   │   └── AskAI.tsx
│   │   └── ChatInterface.tsx
│   │
│   └── insights/               # Shared insights components
│       ├── MetricCard.tsx
│       ├── ThemeChart.tsx
│       ├── SentimentTrend.tsx
│       └── PriorityList.tsx
│
├── pages/
│   ├── newspaper/
│   │   ├── Feed.tsx            # Main newspaper feed
│   │   ├── AllFeedback.tsx     # Feedback list with clip actions
│   │   ├── ThemeExplorer.tsx   # Interactive theme exploration
│   │   └── Search.tsx          # Semantic search
│   │
│   └── ddx/
│       ├── Workbench.tsx       # Main DDx interface
│       └── Sessions.tsx        # Session history
│
├── hooks/
│   ├── useApi.ts               # API wrapper
│   ├── useFeedback.ts          # Feedback queries
│   ├── useClips.ts             # Clips management
│   ├── useDDxTools.ts          # DDx tool queries
│   ├── useSessions.ts          # Session management
│   ├── useNewspaper.ts         # Newspaper stories
│   └── useMode.ts              # Mode state
│
├── stores/
│   ├── modeStore.ts            # Zustand: mode toggle
│   ├── clipsStore.ts           # Zustand: clips collection
│   ├── ddxStore.ts             # Zustand: DDx session state
│   └── notificationStore.ts    # Zustand: alerts
│
├── lib/
│   ├── api.ts                  # API client
│   ├── utils.ts                # Helper functions
│   └── constants.ts            # App constants
│
└── types/
    ├── feedback.ts             # Feedback types
    ├── newspaper.ts            # Story types
    ├── ddx.ts                  # DDx types (clips, findings, tools)
    └── sessions.ts             # Session types
```

---

## Component Specifications

### Core UI Components

#### `Button.tsx`

**Variants:**

- `primary` — Solid indigo (Newspaper) / amber (DDx)
- `secondary` — Outlined
- `ghost` — Text only
- `danger` — Red for destructive actions

**Sizes:** `sm`, `md`, `lg`

**States:** Default, Hover, Active, Disabled, Loading

#### `Card.tsx`

**Variants:**

- `default` — Standard surface card
- `elevated` — With shadow + glass effect
- `interactive` — Hover state with scale
- `story` — Newspaper story card with clip action

#### `Badge.tsx`

**Sentiment Badges:**

- 😊 Positive — Green
- 😐 Neutral — Gray
- 😞 Negative — Red
- 🤔 Mixed — Purple

**Urgency Badges:**

- 🔴 Critical — Red pulsing
- 🟠 High — Orange
- 🟡 Medium — Yellow
- 🟢 Low — Green

### Newspaper Components

#### `StoryCard.tsx`

```typescript
interface StoryCardProps {
  story: Story;
  onClip: (story: Story) => void;
  onDiveIn?: (story: Story) => void; // Navigate to DDx
}
```

#### `ClipButton.tsx`

```typescript
interface ClipButtonProps {
  item: Clippable;
  isClipped: boolean;
  onClip: () => void;
  size?: "sm" | "md";
}
```

#### `SentimentMap.tsx`

Interactive treemap/heatmap of themes:

- Size = volume
- Color = sentiment (red to green gradient)
- Click = view theme details

### DDx Components

#### `Workbench.tsx`

Main DDx container:

```typescript
interface WorkbenchProps {
  sessionId: string;
}
```

Layout:

- Left panel: Clips (collapsible)
- Center: Tool canvas
- Right panel: Findings (collapsible)

#### `ToolCanvas.tsx`

```typescript
interface ToolCanvasProps {
  tool: DDxTool;
  clips: Clip[];
  onSaveFinding: (finding: Finding) => void;
}
```

#### `FindingsPanel.tsx`

```typescript
interface FindingsPanelProps {
  findings: Finding[];
  onExport: () => void;
}
```

---

## State Management

### Mode Store (Zustand)

```typescript
interface ModeStore {
  mode: "newspaper" | "ddx";
  setMode: (mode: "newspaper" | "ddx") => void;
  toggleMode: () => void;
}
```

### Clips Store

```typescript
interface ClipsStore {
  clips: Clip[];
  addClip: (clip: Omit<Clip, "id" | "clipped_at">) => void;
  removeClip: (id: string) => void;
  clearClips: () => void;
  clipCount: number;
}
```

### DDx Store

```typescript
interface DDxStore {
  sessionId: string | null;
  activeTool: DDxTool | null;
  findings: Finding[];
  toolResults: Map<string, ToolResult>;

  setActiveTool: (tool: DDxTool) => void;
  addFinding: (finding: Finding) => void;
  saveSession: () => Promise<void>;
  loadSession: (id: string) => Promise<void>;
}
```

### Notification Store

```typescript
interface NotificationStore {
  alerts: Alert[];
  unreadCount: number;

  fetchAlerts: () => Promise<void>;
  dismissAlert: (id: string) => void;
  markAllRead: () => void;
}
```

### Breakpoints

| Name  | Min Width | Layout Changes                 |
| ----- | --------- | ------------------------------ |
| `sm`  | 640px     | Single column, bottom nav      |
| `md`  | 768px     | Sidebar collapsible            |
| `lg`  | 1024px    | Full sidebar, 2-column content |
| `xl`  | 1280px    | 3-column dashboard             |
| `2xl` | 1536px    | Max width container            |

### Mobile Considerations

- **Sidebar:** Bottom navigation on mobile
- **Investigation:** Full-screen chat, evidence as sheet
- **Filters:** Sheet overlay instead of sidebar
- **Cards:** Stack vertically, full width

---

## Accessibility

- **WCAG 2.1 AA** compliance target
- **Keyboard navigation** for all interactive elements
- **Focus indicators** visible and consistent
- **Screen reader** labels for icons and badges
- **Color contrast** minimum 4.5:1 for text
- **Reduced motion** preference respected

---

## Performance Targets

| Metric                   | Target  |
| ------------------------ | ------- |
| First Contentful Paint   | < 1.5s  |
| Largest Contentful Paint | < 2.5s  |
| Time to Interactive      | < 3.0s  |
| Cumulative Layout Shift  | < 0.1   |
| Bundle Size (gzipped)    | < 150KB |

### Optimization Strategies

1. **Code Splitting:** Route-based lazy loading
2. **Query Caching:** TanStack Query with stale-while-revalidate
3. **Virtualization:** Long lists use react-window
4. **Image Optimization:** Lazy loading, WebP format
5. **Prefetching:** Hover-triggered prefetch for navigation

---

## Future Enhancements (v2.1+)

### Hypothesis Testing Mode

**Concept:** PM states a hypothesis, agent validates/refutes with evidence

**Example Flow:**

```
PM: "I believe users are churning because of poor mobile experience"

Agent: "Let me test this hypothesis against the data..."

Agent: "PARTIALLY SUPPORTED
        - 34% of negative feedback mentions mobile
        - However, 'pricing' is mentioned in 45% of churn-related feedback
        - Suggest investigating pricing as primary factor

        [See supporting evidence] [See counter-evidence]"
```

**Deferred because:** Requires more sophisticated reasoning pipeline and confidence scoring. Will build on top of DDx tools infrastructure.

**Prerequisites:**

- Stable DDx tools implementation
- User feedback on current investigation UX
- Improved AI reasoning capabilities

### Additional Future Features

1. **Scheduled Reports:** Email/Slack daily digests
2. **Team Collaboration:** Shared sessions, annotations
3. **Custom Dashboards:** Drag-and-drop widget arrangement
4. **Export & Reporting:** PDF/CSV generation
5. **Integrations:** Direct source connections (Zendesk, Discord bots)

---

## Success Criteria

| Metric          | Target                               |
| --------------- | ------------------------------------ |
| Mode adoption   | 50%+ users try DDx mode              |
| Clips usage     | Avg 3+ clips per session             |
| Tool usage      | Avg 2+ tools used per DDx session    |
| Session depth   | Avg 4+ findings per investigation    |
| Time to insight | < 3 minutes from question to finding |
| Return visits   | 3+ sessions per PM per week          |
| Satisfaction    | NPS > 50 for DDx experience          |

---

## Summary: The Two Modes

| Aspect          | 📰 Newspaper Mode           | 🔬 DDx Mode                   |
| --------------- | --------------------------- | ----------------------------- |
| **Metaphor**    | Reading the morning paper   | Dr. House's drafting table    |
| **Goal**        | Get oriented, spot patterns | Diagnose, investigate, act    |
| **Interaction** | Browse, scan, clip          | Analyze, question, synthesize |
| **Output**      | Awareness + clips           | Findings + actionables        |
| **Key Action**  | 📎 Clip it                  | 📋 Save finding               |
| **AI Role**     | Surface stories             | Answer questions              |
| **Color**       | Indigo                      | Amber                         |

---

## Appendix: Tailwind Config

```javascript
// tailwind.config.js
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#6366F1",
          50: "#EEEEFF",
          // ... full palette
        },
        surface: {
          DEFAULT: "#1E293B",
          elevated: "#334155",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-in": "slideIn 0.3s ease-out",
      },
    },
  },
  plugins: [require("@tailwindcss/forms"), require("@tailwindcss/typography")],
};
```

---

_Document Version: 1.0_  
_Last Updated: January 20, 2026_  
_Author: Product Team_

# PRD: AI-Powered Theme Feature Builder

**Version:** 1.0  
**Date:** January 21, 2026  
**Status:** In Development  
**Owner:** Product Team

---

## Executive Summary

Enable Product Managers to interactively test feature ideas against theme-related feedback using AI-assisted validation and ideation. PMs can click on a theme, view related feedback in a context pane, draft feature requirements, and receive AI analysis that validates coverage and provides creative suggestions.

---

## Problem Statement

### Current Pain Points

**Problem:** PMs analyzing feedback themes miss critical feature requirements because they rely on manual note-taking and incomplete context.

**User Journey Example:**

1. PM reviews "import-features" theme
2. Sees complaints about .docx and PDF imports
3. Documents requirements and hands off to developers
4. **Later discovers** users also requested YouTube video links as import sources
5. Requires additional development cycle and delayed deployment

**Root Cause:** No systematic way to ensure all feedback within a theme is addressed by a feature specification.

### Goals

1. **Comprehensive Coverage:** Ensure PMs capture all feedback requirements before development
2. **AI Assistance:** Provide intelligent validation and creative sounding board for feature ideas
3. **Contextual Work:** Enable PMs to work with feedback in context, not scattered notes
4. **Cross-Theme Insights:** Allow PMs to connect related feedback across multiple themes

---

## Solution Overview

### Core Feature: Idea Playground Sidebar

**Trigger:** PM clicks on any theme from the Insights page

**Interface:** Right-side slide-in panel ("Idea Playground") with flexible layout:

1. **Header** - "Idea Playground" title with close button
2. **Feedback/Context Workspace** (scrollable, flexible height) - Combine, correlate, and play with feedback/insights
3. **Requirements Input** (fixed at bottom, 150px) - Always accessible prompt-style input
4. **Chat Interface** (replaces workspace after first submission) - Iterative AI conversation for refinement

**Initial Workflow:**

```
1. Click Theme → Playground Opens
2. Auto-loads feedback for theme (max 20 items)
3. PM can add/remove feedback items (cross-theme supported)
4. PM explores feedback, makes connections, adds notes
5. PM writes initial feature idea in bottom input
6. PM selects AI mode: Validator or Sounding Board
7. Click "Submit" → Chat interface activates
8. AI responds with analysis
9. PM iterates via chat messages to refine spec
10. Click "Save Feature Spec" → Saves to My Features
```

**Chat Refinement Workflow:**

```
1. After first AI response, workspace transforms to chat view
2. Shows conversation history (feedback context + responses)
3. Bottom input remains fixed for follow-up questions
4. PM can ask: "What about edge case X?", "Add Y requirement", etc.
5. AI maintains context of feedback + previous requirements
6. PM can toggle feedback pane visibility for reference
7. Final spec emerges from conversation synthesis
```

**My Features Navigation:**

- New left sidebar button at bottom: "My Features" (icon: lightbulb or document)
- Clicking shows main view with saved feature specs grid/list
- Empty state: "No feature specs yet. Start exploring themes!"
- Each card shows: title, themes, date, preview of requirements

---

## User Stories

### Primary User: Product Manager

**US-1:** As a PM, I want to click on a theme and open an idea playground, so I can explore feedback in a dedicated workspace.

**US-2:** As a PM, I want to select and arrange feedback items like a thinkpad, so I can visually connect related insights.

**US-3:** As a PM, I want to add feedback from other themes to my playground, so I can synthesize cross-cutting patterns.

**US-4:** As a PM, I want to have a conversation with AI about my feature idea, so I can iteratively refine requirements.

**US-5:** As a PM, I want AI to maintain context throughout our conversation, so each response builds on previous discussion.

**US-6:** As a PM, I want to save refined feature specs to "My Features", so I can access them from a dedicated section.

**US-7:** As a PM, I want to view all my saved feature specs in one place, so I can track my ideation progress.

**US-8:** As a PM, I want the input always visible at the bottom, so I can quickly add thoughts while exploring feedback.

**US-9:** As a PM, I want a maximum of 20 feedback items in context, so the interface remains manageable.

---

## Functional Requirements

### FR-1: Navigation & Sidebar Trigger

- **FR-1.1:** Add "My Features" button to left sidebar at bottom (below existing nav items)
- **FR-1.2:** "My Features" button icon: lightbulb or layered documents
- **FR-1.3:** Clicking "My Features" navigates to feature specs main view (replaces dashboard content)
- **FR-1.4:** All theme elements on Insights page must be clickable
- **FR-1.5:** Clicking a theme opens the Idea Playground sidebar from the right
- **FR-1.6:** Sidebar slides in with 480px width, overlay dims background
- **FR-1.7:** ESC key or clicking overlay closes sidebar (prompts to save if unsaved changes)
- **FR-1.8:** Sidebar header displays "Idea Playground" title
- **FR-1.9:** Sidebar state persists during page navigation within app

### FR-2: Feedback Context Management

- **FR-2.1:** Sidebar auto-loads feedback for selected theme on open
- **FR-2.2:** Display feedback as cards with: content preview (100 chars), author, date, sentiment badge, checkbox
- **FR-2.3:** Maximum 20 feedback items can be selected at once
- **FR-2.4:** When 20 items selected, disable remaining checkboxes with tooltip: "Max 20 items reached"
- **FR-2.5:** Show counter: "X/20 items selected"
- **FR-2.6:** Provide "Add More Feedback" button that opens mini-search modal
- **FR-2.7:** Mini-search supports: theme dropdown filter, text search, date range
- **FR-2.8:** Selected feedback persists during sidebar session (until closed)
- **FR-2.9:** Show "Remove All" button to clear selections
- **FR-2.10:** Feedback list is scrollable independently

### FR-3: Requirements Input (Fixed Bottom)

- **FR-3.1:** Fixed input area at sidebar bottom (150px height, always visible)
- **FR-3.2:** Textarea with placeholder: "Describe your feature idea or ask a question..."
- **FR-3.3:** Min 20 chars to submit, max 2000 chars per message
- **FR-3.4:** Display character count in bottom-right corner
- **FR-3.5:** Submit button (icon: send arrow) in bottom-right
- **FR-3.6:** Auto-resize textarea as user types (max 4 lines before scroll)
- **FR-3.7:** Shift+Enter for new line, Enter to submit
- **FR-3.8:** Disable submit during AI processing
- **FR-3.9:** Auto-save draft to localStorage every 3 seconds (debounced)

### FR-4: AI Mode Selection

- **FR-4.1:** Show mode selector in sidebar header (next to "Idea Playground" title)
- **FR-4.2:** Dropdown with options: "Validator" | "Sounding Board" | "Auto"
- **FR-4.3:** Display mode description on hover:
  - **Validator:** "Validate requirements against feedback"
  - **Sounding Board:** "Explore creative ideas and alternatives"
  - **Auto:** "AI decides best mode based on your message"
- **FR-4.4:** Default mode: Auto
- **FR-4.5:** Mode selection persists in session storage
- **FR-4.6:** Show current mode badge in chat messages (e.g., "🔍 Validator" or "💡 Sounding Board")

### FR-5: Chat-Based AI Refinement

- **FR-5.1:** After first submission, transform workspace into chat interface
- **FR-5.2:** Chat area fills scrollable space above fixed bottom input
- **FR-5.3:** Message bubbles:
  - User messages: right-aligned, blue background
  - AI messages: left-aligned, gray background with mode badge
- **FR-5.4:** Show typing indicator (3 animated dots) during AI processing
- **FR-5.5:** Loading timeout: 30 seconds, with retry option
- **FR-5.6:** **Validator Mode Response Format:**
  - Coverage score (0-100%) at top
  - Addressed feedback items (collapsible list)
  - Unaddressed feedback items (collapsible list)
  - Specific gaps and suggestions
  - Follow-up questions AI can help with
- **FR-5.7:** **Sounding Board Mode Response Format:**
  - Creative suggestions (bulleted)
  - Alternative approaches
  - Edge cases to consider
  - Enhancement ideas
  - Probing questions to explore
- **FR-5.8:** Render markdown in AI responses (bold, lists, code blocks)
- **FR-5.9:** Add "Toggle Feedback Pane" button in chat view (collapses context pane)
- **FR-5.10:** Show feedback reference chips in chat (e.g., "Based on 12 feedback items")
- **FR-5.11:** Conversation maintains full context (feedback + all prior messages)
- **FR-5.12:** Scroll to latest message automatically
- **FR-5.13:** Show "Synthesize Requirements" button after 3+ exchanges (generates final spec from conversation)

### FR-6: Feature Spec Persistence

- **FR-6.1:** "Save Feature Spec" button in sidebar header (requires ≥1 selected feedback + conversation started)
- **FR-6.2:** Save modal appears with:
  - Title input (default: "Feature Spec for {theme_name} - {date}")
  - Preview of synthesized requirements (from conversation)
  - Linked feedback count and themes
  - Save location: "My Features"
- **FR-6.3:** Save to database with: title, synthesized_requirements, conversation_history[], context_feedback_ids[], theme_ids[], ai_mode, timestamps
- **FR-6.4:** After save, show toast: "Saved to My Features" with "View" link
- **FR-6.5:** Provide "Start from Template" dropdown at sidebar top (loads previous specs)
- **FR-6.6:** Loading a spec populates: feedback selections, restarts chat with spec context
- **FR-6.7:** Show "Unsaved changes" indicator if conversation has unpersisted messages
- **FR-6.8:** Auto-save conversation to localStorage every message (recovery on crash)

### FR-7: My Features View

- **FR-7.1:** Clicking "My Features" nav button shows dedicated main view
- **FR-7.2:** View header: "My Features" title + "New Feature Idea" button (opens playground)
- **FR-7.3:** Display saved specs as cards in grid layout (3 columns on desktop)
- **FR-7.4:** Each card shows:
  - Title (editable on hover)
  - Linked theme tags (clickable)
  - Date created/modified
  - Requirements preview (first 150 chars)
  - Feedback count badge
  - Action menu: Edit, Duplicate, Export, Delete
- **FR-7.5:** Empty state: Illustration + "No feature specs yet" + "Explore Insights" CTA
- **FR-7.6:** Filter bar: Search by title, filter by theme, sort by date/title
- **FR-7.7:** Click card to open in playground (loads conversation and feedback)
- **FR-7.8:** Export options: Markdown, PDF, Copy to clipboard

### FR-8: Cross-Theme Support

- **FR-8.1:** Feature specs can reference multiple themes (stored as theme_ids array)
- **FR-8.2:** When adding feedback via mini-search, show theme tag for each item
- **FR-8.3:** Display unique theme count in sidebar header: "2 themes" (next to title)
- **FR-8.4:** Primary theme is the one clicked initially (highlighted in tags)

---

## Technical Requirements

### Backend Architecture

#### TR-1: Database Schema Extensions

**New Table: `feature_specs`**

```sql
CREATE TABLE feature_specs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  requirements TEXT NOT NULL,
  context_feedback_ids TEXT NOT NULL, -- JSON array
  theme_ids TEXT NOT NULL, -- JSON array
  ai_mode TEXT CHECK(ai_mode IN ('validator', 'sounding_board')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_feature_specs_themes ON feature_specs(theme_ids);
CREATE INDEX idx_feature_specs_created ON feature_specs(created_at DESC);
```

**Schema Changes:**

- No changes to existing tables (feedback, themes, feedback_themes remain as-is)

#### TR-2: API Endpoints

**GET /api/feedback?theme={name}&limit=20**

- Returns feedback items linked to specified theme
- Sorted by: urgency (critical first), then sentiment (negative first), then date (recent first)
- Limit: 20 items max
- Response: Array of Feedback objects with themes included

**GET /api/feedback/search**

- Query params: `q` (text), `theme`, `start_date`, `end_date`, `limit`
- Returns matching feedback for mini-search modal
- Same sorting as above

**POST /api/feature-specs**

- Body: { title, requirements, context_feedback_ids[], theme_ids[], ai_mode }
- Creates new feature spec
- Returns: Created spec with ID

**PUT /api/feature-specs/:id**

- Updates existing feature spec
- Returns: Updated spec

**GET /api/feature-specs?theme={name}**

- Returns all feature specs containing theme
- Sorted by updated_at DESC
- For "Load Previous Specs" dropdown

**GET /api/feature-specs/:id**

- Returns single feature spec with full details

**DELETE /api/feature-specs/:id**

- Soft delete (optional) or hard delete feature spec

**POST /api/ai/validate-feature**

- Body: { requirements, feedback_items[], mode: 'validator' | 'sounding_board' }
- Calls Workers AI with mode-specific prompt
- Returns: Structured JSON response (see TR-3)

#### TR-3: AI Validation System

**AI Model:** `@cf/meta/llama-3.1-8b-instruct`

**Validator Prompt Template:**

```
You are a Product Requirements Validator. Analyze if the proposed feature requirements comprehensively address all user feedback.

FEEDBACK ITEMS:
{feedback_list}

PROPOSED REQUIREMENTS:
{requirements}

Analyze and return JSON:
{
  "coverage_score": <0-100>,
  "addressed_feedback": [
    {"feedback_id": "...", "how_addressed": "..."}
  ],
  "unaddressed_feedback": [
    {"feedback_id": "...", "missing_requirement": "..."}
  ],
  "gaps": ["..."],
  "suggestions": ["..."]
}
```

**Sounding Board Prompt Template:**

```
You are a Creative Product Strategist and brainstorming partner. Help explore and enhance this feature idea.

FEEDBACK CONTEXT:
{feedback_list}

FEATURE IDEA:
{requirements}

Provide creative analysis as JSON:
{
  "creative_suggestions": ["..."],
  "alternative_approaches": ["..."],
  "edge_cases": ["..."],
  "enhancement_ideas": ["..."],
  "questions_to_explore": ["..."],
  "risks_to_consider": ["..."]
}
```

**Token Management:**

- Max input tokens: ~3000 (feedback + requirements)
- If feedback exceeds limit, use AI summaries instead of full text
- Fallback: Truncate oldest feedback items

#### TR-4: Cloudflare Workers Setup

**Bindings Required:**

- `DB` - D1 database (existing)
- `AI` - Workers AI (existing)
- `CACHE` - KV for caching AI responses (existing)

**Caching Strategy:**

- Cache AI responses by hash of (requirements + feedback_ids + mode)
- TTL: 1 hour
- Invalidate on requirements change

---

### Frontend Architecture

#### TR-5: Component Structure

**New Components:**

1. **`IdeaPlaygroundSidebar.js`** - Main sidebar container
2. **`PlaygroundHeader.js`** - Title, mode selector, save button, close
3. **`FeedbackWorkspace.js`** - Initial feedback exploration view
4. **`ChatInterface.js`** - Conversation view (replaces workspace after first submit)
5. **`ChatMessage.js`** - Individual message bubble (user/AI)
6. **`FixedBottomInput.js`** - Always-visible input area
7. **`FeedbackSearchModal.js`** - Mini-search for adding feedback
8. **`FeedbackReferenceChip.js`** - Inline feedback reference in chat
9. **`MyFeaturesView.js`** - Main view for saved specs
10. **`FeatureSpecCard.js`** - Card component for spec display

**Component Hierarchy:**

```
App
├── LeftSidebar (existing)
│   └── MyFeaturesButton (new, bottom position)
├── MainView
│   ├── Dashboard (existing)
│   ├── Insights (existing)
│   └── MyFeaturesView (new)
│       ├── Header ("My Features", filters, new button)
│       ├── FeatureSpecCard[] (grid layout)
│       └── EmptyState
└── IdeaPlaygroundSidebar
    ├── PlaygroundHeader
    │   ├── Title ("Idea Playground")
    │   ├── ThemeBadges (linked themes count)
    │   ├── ModeSelector (dropdown)
    │   ├── SaveButton
    │   └── CloseButton
    ├── DynamicWorkspace (toggles between two views)
    │   ├── FeedbackWorkspace (initial state)
    │   │   ├── FeedbackCard[] (checkbox, content, metadata)
    │   │   ├── Counter (X/20)
    │   │   └── AddMoreButton → FeedbackSearchModal
    │   └── ChatInterface (after first submit)
    │       ├── ConversationScroll
    │       │   ├── ContextSummary (feedback count, themes)
    │       │   ├── ChatMessage[] (user + AI)
    │       │   └── TypingIndicator
    │       ├── ToggleFeedbackButton (collapse/expand context pane)
    │       └── SynthesizeButton (after 3+ exchanges)
    └── FixedBottomInput
        ├── Textarea (auto-resize)
        ├── CharCounter
        └── SubmitButton
```

#### TR-6: State Management

**Playground State Object:**

```javascript
{
  isOpen: boolean,
  view: 'workspace' | 'chat', // toggles after first submit
  primaryTheme: string,
  linkedThemes: string[], // all themes with feedback selected
  selectedFeedback: Feedback[], // max 20
  conversation: Message[], // {role: 'user'|'ai', content, mode, timestamp}
  currentInput: string,
  aiMode: 'auto' | 'validator' | 'sounding_board',
  isProcessing: boolean,
  feedbackPaneVisible: boolean, // for chat view toggle
  currentSpecId: null | string,
  hasUnsavedChanges: boolean,
  synthesizedRequirements: null | string // generated from conversation
}
```

**My Features State Object:**

```javascript
{
  specs: FeatureSpec[],
  filters: {
    searchQuery: string,
    selectedThemes: string[],
    sortBy: 'date' | 'title'
  },
  isLoading: boolean
}
```

**Persistence:**

- LocalStorage: Draft input, conversation history (auto-recovery)
- SessionStorage: Sidebar state, AI mode preference
- Database: Saved feature specs with full conversation history

#### TR-7: Integration Points

**Insights Page Modifications:**

- Add click handlers to theme bars in `PrioritiesSection`
- Add click handlers to theme bars in `ThemesSection`
- Import and mount `FeatureSidebar` component
- Pass theme name to sidebar on click

**API Integration:**

- Use existing `api.js` client
- Add new methods: `fetchThemeFeedback()`, `saveFeatureSpec()`, `validateWithAI()`

---

## UI/UX Specifications

### Visual Design

**Sidebar Appearance:**

- Width: 480px (fixed)
- Background: #FFFFFF
- Shadow: 0 0 24px rgba(0,0,0,0.2)
- Slide animation: 350ms ease-out
- Z-index: 1000
- Border-left: 1px solid #E5E7EB

**Layout Sections:**

- Header: 64px (fixed) - Title, badges, mode selector, buttons
- Workspace/Chat Area: calc(100vh - 64px - 150px) - Scrollable content
- Bottom Input: 150px (fixed) - Always visible at bottom

**Chat Message Styling:**

- User messages: Right-aligned, background from CSS variables (--color-primary-light), max-width 80%, border-radius 12px 12px 0 12px
- AI messages: Left-aligned, background #F3F4F6, max-width 85%, border-radius 12px 12px 12px 0
- Message spacing: 12px vertical gap
- Timestamp: Small gray text below each message
- Mode badge: Small pill next to AI messages

**Color Coding:**

- Auto mode: Neutral gray (#6B7280)
- Validator mode: Blue accent (#2563EB)
- Sounding Board mode: Purple accent (#7C3AED)
- Addressed feedback: Green background (#DCFCE7)
- Unaddressed feedback: Yellow background (#FEF9C3)
- Chat background: Very light gray (#F9FAFB)

**My Features View:**

- Card grid: 3 columns (desktop), 2 (tablet), 1 (mobile)
- Card dimensions: Auto height, 16px padding, border-radius 8px
- Card hover: Lift effect (translateY -2px, shadow increase)
- Theme tags: Small colored pills matching theme colors

### Interaction Patterns

**Loading States:**

- Skeleton loaders for feedback cards during fetch
- Spinner overlay for AI analysis (with "Analyzing..." text)
- Disabled state for buttons during processing

**Error Handling:**

- Toast notifications for API errors
- Inline validation errors (e.g., "Min 100 characters required")
- Retry button on AI timeout

**Keyboard Shortcuts:**

- `ESC` - Close sidebar (prompt if unsaved)
- `Cmd/Ctrl + S` - Save feature spec
- `Enter` - Submit message (Shift+Enter for new line)
- `Cmd/Ctrl + K` - Focus input
- `Cmd/Ctrl + /` - Toggle feedback pane (in chat view)

---

## Implementation Phases

### Group 1: Backend Foundation (4-6 hours)

**Objective:** Establish database schema, CRUD endpoints, and feedback filtering

**Tasks:**

1. Add `feature_specs` table to schema.sql
2. Run migration to update D1 database
3. Create `src/routes/feature-specs.ts` with CRUD endpoints
4. Extend `src/routes/feedback.ts` with theme filtering and search
5. Update `src/types.ts` with new interfaces
6. Test all endpoints with curl/Postman

**Deliverables:**

- Working API for feature specs
- Theme-filtered feedback endpoint
- Database schema deployed

**Acceptance Criteria:**

- ✅ `POST /api/feature-specs` creates spec and returns ID
- ✅ `GET /api/feedback?theme=X` returns max 20 items sorted correctly
- ✅ `GET /api/feedback/search` supports multi-param filtering
- ✅ Schema includes all required indexes

---

### Group 2: AI Validation System (3-4 hours)

**Objective:** Implement dual-mode AI validator with structured responses

**Tasks:**

1. Create `src/routes/ai-validator.ts` with validation endpoint
2. Implement validator prompt template with JSON output
3. Implement sounding board prompt template with JSON output
4. Add response parsing and error handling
5. Integrate caching via KV
6. Test both modes with sample data

**Deliverables:**

- `POST /api/ai/validate-feature` endpoint
- Dual-mode prompt system
- Cached responses

**Acceptance Criteria:**

- ✅ Validator mode returns coverage score + gap analysis
- ✅ Sounding board mode returns creative suggestions
- ✅ Handles 20 feedback items + 2000 char requirements
- ✅ Returns within 10 seconds (cached) or 30 seconds (fresh)
- ✅ Proper error handling for AI failures

---

### Group 3: Frontend Implementation (8-10 hours)

**Objective:** Build Idea Playground with chat interface and My Features view

**Tasks:**

1. **Navigation Update (30 min)**
   - Add "My Features" button to left sidebar (bottom position)
   - Add routing for `/my-features` view

2. **My Features View (2 hours)**
   - Create `MyFeaturesView.js` with grid layout
   - Create `FeatureSpecCard.js` component
   - Implement filters (search, theme, sort)
   - Add empty state illustration
   - Connect to API for loading/deleting specs

3. **Playground Sidebar Structure (1.5 hours)**
   - Create `IdeaPlaygroundSidebar.js` container
   - Create `PlaygroundHeader.js` with mode selector
   - Create `FixedBottomInput.js` (always visible)
   - Implement sidebar open/close with overlay

4. **Feedback Workspace (1.5 hours)**
   - Create `FeedbackWorkspace.js` (initial view)
   - Implement feedback selection (max 20)
   - Create `FeedbackSearchModal.js` for cross-theme search
   - Add feedback counter and theme badges

5. **Chat Interface (2.5 hours)**
   - Create `ChatInterface.js` component
   - Create `ChatMessage.js` with user/AI styling
   - Implement conversation scroll with auto-scroll
   - Add typing indicator during AI processing
   - Add mode badge rendering
   - Implement "Toggle Feedback Pane" button
   - Add "Synthesize Requirements" button (after 3+ messages)

6. **State Management & Integration (1 hour)**
   - Implement state transitions (workspace → chat)
   - Connect fixed bottom input to both views
   - Add localStorage auto-save for conversation
   - Integrate with Insights page (theme click handlers)

7. **API Integration (1 hour)**
   - Add chat endpoint methods to `api.js`
   - Implement conversation context management
   - Add synthesize requirements endpoint
   - Connect save flow to My Features

8. **Styling & Polish (1 hour)**
   - Style chat messages with existing CSS variables
   - Add animations (message appear, typing indicator)
   - Ensure mobile responsive (sidebar full-width <768px)
   - Test keyboard shortcuts

**Deliverables:**

- My Features navigation and main view
- Idea Playground sidebar with chat interface
- Integrated with Insights page
- Full conversation workflow

**Acceptance Criteria:**

- ✅ "My Features" nav button shows saved specs view
- ✅ Empty state displays correctly
- ✅ Clicking theme opens Idea Playground with feedback loaded
- ✅ Can select/deselect feedback (max 20 enforced)
- ✅ Fixed bottom input always visible and functional
- ✅ First submit transforms workspace into chat interface
- ✅ Chat messages display with correct styling (user right, AI left)
- ✅ AI mode badge shows on AI messages
- ✅ Conversation maintains context across messages
- ✅ Can toggle feedback pane visibility in chat view
- ✅ "Synthesize Requirements" appears after 3+ exchanges
- ✅ Can save feature spec to My Features
- ✅ Saved specs appear in My Features view
- ✅ Can load previous spec into playground
- ✅ Keyboard shortcuts work (ESC, Enter, Cmd+K, Cmd+/)
- ✅ Mobile responsive (480px sidebar → full-width on <768px)

---

## Success Metrics

**Primary KPIs:**

- **Feature Coverage Rate:** % of themes with saved feature specs
- **AI Usage:** # of AI validations run per PM per week
- **Iteration Rate:** Average # of requirement edits before saving spec
- **Cross-Theme Usage:** % of specs referencing multiple themes

**Secondary Metrics:**

- Time spent per feature spec (target: <30 min)
- Feedback items covered per spec (target: avg 8-12 of 20)
- AI mode preference (validator vs sounding board split)
- Saved spec reuse rate (% of specs loaded/edited later)

---

## Risks & Mitigations

| Risk                                     | Impact | Mitigation                                                        |
| ---------------------------------------- | ------ | ----------------------------------------------------------------- |
| AI token limits with 20 feedback items   | High   | Use summaries instead of full text; implement smart truncation    |
| AI response quality varies               | Medium | Provide prompt refinement based on testing; allow manual override |
| PMs prefer external tools (Notion, etc.) | High   | Ensure export functionality; integrate with workflow              |
| Sidebar UX feels cramped                 | Medium | Extensive user testing; allow detached window mode                |
| Performance with large feedback datasets | Medium | Implement pagination, lazy loading, and caching                   |

---

## Future Enhancements (Post-MVP)

1. **Collaborative Editing:** Multiple PMs can work on same spec
2. **Version Control:** Track requirement changes over time with diffs
3. **Export Formats:** Export specs to Markdown, Jira, Linear
4. **AI Training:** Fine-tune prompts based on PM feedback
5. **Feature Prioritization:** AI suggests implementation priority
6. **Developer Handoff:** Auto-generate technical specs from requirements
7. **Impact Tracking:** Link specs to shipped features, measure feedback resolution

---

## Appendix: API Contracts

### POST /api/feature-specs

**Request:**

```json
{
  "title": "Import Features - Multi-format Support",
  "requirements": "Support importing from .docx, PDF, and YouTube links...",
  "context_feedback_ids": ["fb_123", "fb_456", "fb_789"],
  "theme_ids": ["theme_import", "theme_files"],
  "ai_mode": "validator"
}
```

**Response:**

```json
{
  "id": "spec_abc123",
  "title": "Import Features - Multi-format Support",
  "requirements": "...",
  "context_feedback_ids": ["fb_123", "fb_456", "fb_789"],
  "theme_ids": ["theme_import", "theme_files"],
  "ai_mode": "validator",
  "created_at": "2026-01-21T10:30:00Z",
  "updated_at": "2026-01-21T10:30:00Z"
}
```

### POST /api/ai/validate-feature

**Request:**

```json
{
  "requirements": "Support importing from .docx, PDF, and YouTube links...",
  "feedback_items": [
    { "id": "fb_123", "content": "Need .docx import", "sentiment": "negative" },
    { "id": "fb_456", "content": "PDF import broken", "sentiment": "critical" }
  ],
  "mode": "validator"
}
```

**Response (Validator Mode):**

```json
{
  "mode": "validator",
  "coverage_score": 75,
  "addressed_feedback": [
    {
      "feedback_id": "fb_123",
      "how_addressed": "Requirements explicitly mention .docx support"
    }
  ],
  "unaddressed_feedback": [
    {
      "feedback_id": "fb_789",
      "missing_requirement": "No mention of import size limits or error handling"
    }
  ],
  "gaps": [
    "Consider file size limits for imports",
    "Define error handling for unsupported formats"
  ],
  "suggestions": [
    "Add batch import capability",
    "Provide import progress indicators"
  ]
}
```

**Response (Sounding Board Mode):**

```json
{
  "mode": "sounding_board",
  "creative_suggestions": [
    "Consider drag-and-drop interface for imports",
    "Add preview before final import"
  ],
  "alternative_approaches": [
    "Auto-detect format instead of manual selection",
    "Offer cloud storage integrations (Google Drive, Dropbox)"
  ],
  "edge_cases": [
    "Large files (>100MB)",
    "Password-protected documents",
    "Corrupted file handling"
  ],
  "enhancement_ideas": [
    "Import history and favorites",
    "Scheduled imports from URLs"
  ],
  "questions_to_explore": [
    "Should imports be processed async or real-time?",
    "What metadata should be extracted from imports?"
  ],
  "risks_to_consider": [
    "Security risks with untrusted file uploads",
    "Performance impact on system with concurrent imports"
  ]
}
```

---

## Sign-off

**Product Approval:** **\*\***\_\_\_**\*\***  
**Engineering Approval:** **\*\***\_\_\_**\*\***  
**Design Approval:** **\*\***\_\_\_**\*\***

---

**End of PRD**

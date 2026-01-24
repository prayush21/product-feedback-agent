import { useState, useEffect } from "react";
import { api } from "../api";
import { Priority, Theme, Feedback, FeatureSpec } from "../types";
import { usePlayground } from "../context/PlaygroundContext";
import { SentimentBadge, NoteSpecCard } from "../components";

type TabName = "priorities" | "themes" | "sources" | "my-ideas";

export function Insights() {
  const [activeTab, setActiveTab] = useState<TabName>("priorities");
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [sources, setSources] = useState<any[]>([]);
  const [myIdeas, setMyIdeas] = useState<FeatureSpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [groupFeedback, setGroupFeedback] = useState<
    Record<string, Feedback[]>
  >({});
  const {
    openPlayground,
    addFeedback,
    removeFeedback,
    state: playgroundState,
  } = usePlayground();

  useEffect(() => {
    loadTabData(activeTab);
  }, [activeTab]);

  async function loadTabData(tab: TabName) {
    setLoading(true);
    try {
      switch (tab) {
        case "priorities":
          const prioritiesRes = await api.getPriorities();
          setPriorities(prioritiesRes.data || []);
          break;
        case "themes":
          const themesRes = await api.getThemesAnalysis(30);
          setThemes(themesRes.data || []);
          break;
        case "sources":
          const sourcesRes = await api.getSourcesAnalysis();
          setSources(sourcesRes.data || []);
          break;
        case "my-ideas":
          const ideasRes = await api.getFeatureSpecs();
          // Filter only notes
          setMyIdeas(
            (ideasRes.data || []).filter((spec: FeatureSpec) => spec.is_note),
          );
          break;
      }
    } catch (error) {
      console.error(`Failed to load ${tab}:`, error);
    } finally {
      setLoading(false);
    }
  }

  const toggleGroup = async (groupId: string, type: "theme" | "source") => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
      // Load feedback for this group if not already loaded
      if (!groupFeedback[groupId]) {
        try {
          const response =
            type === "theme"
              ? await api.getFeedbackByTheme(groupId)
              : await api.getFeedbackBySource(groupId);
          setGroupFeedback((prev) => ({
            ...prev,
            [groupId]: response.data || [],
          }));
        } catch (error) {
          console.error(`Failed to load feedback for ${groupId}:`, error);
        }
      }
    }
    setExpandedGroups(newExpanded);
  };

  const handleExploreTheme = (themeName: string) => {
    const theme = themes.find(
      (t) => t.name === themeName || t.id === themeName,
    );
    openPlayground(
      theme || { name: themeName },
      groupFeedback[themeName] || [],
    );
  };

  const handleAddFeedbackToPlayground = (feedback: Feedback) => {
    const isInPlayground = isFeedbackInPlayground(feedback.id);
    if (isInPlayground) {
      removeFeedback(feedback.id);
    } else {
      // Open playground if closed, then add feedback
      if (!playgroundState.isOpen) {
        openPlayground();
      }
      addFeedback(feedback);
    }
  };

  const isFeedbackInPlayground = (feedbackId: string) => {
    return playgroundState.selectedFeedback.some((f) => f.id === feedbackId);
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Insights</h1>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => openPlayground()}>
            <span>💡</span> Idea Playground
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === "priorities" ? "active" : ""}`}
          onClick={() => setActiveTab("priorities")}
        >
          🎯 Priorities
        </button>
        <button
          className={`tab ${activeTab === "themes" ? "active" : ""}`}
          onClick={() => setActiveTab("themes")}
        >
          🏷️ Themes
        </button>
        <button
          className={`tab ${activeTab === "sources" ? "active" : ""}`}
          onClick={() => setActiveTab("sources")}
        >
          📡 Sources
        </button>
        <button
          className={`tab ${activeTab === "my-ideas" ? "active" : ""}`}
          onClick={() => setActiveTab("my-ideas")}
        >
          💡 My Ideas
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {activeTab === "priorities" && (
            <PrioritiesTab
              priorities={priorities}
              expandedGroups={expandedGroups}
              groupFeedback={groupFeedback}
              onToggleGroup={(id) => toggleGroup(id, "theme")}
              onExplore={handleExploreTheme}
              onAddFeedback={handleAddFeedbackToPlayground}
              isFeedbackInPlayground={isFeedbackInPlayground}
            />
          )}
          {activeTab === "themes" && (
            <ThemesTab
              themes={themes}
              expandedGroups={expandedGroups}
              groupFeedback={groupFeedback}
              onToggleGroup={(id) => toggleGroup(id, "theme")}
              onExplore={handleExploreTheme}
              onAddFeedback={handleAddFeedbackToPlayground}
              isFeedbackInPlayground={isFeedbackInPlayground}
            />
          )}
          {activeTab === "sources" && (
            <SourcesTab
              sources={sources}
              expandedGroups={expandedGroups}
              groupFeedback={groupFeedback}
              onToggleGroup={(id) => toggleGroup(id, "source")}
              onAddFeedback={handleAddFeedbackToPlayground}
              isFeedbackInPlayground={isFeedbackInPlayground}
            />
          )}
          {activeTab === "my-ideas" && (
            <MyIdeasTab
              ideas={myIdeas}
              onRefresh={() => loadTabData("my-ideas")}
            />
          )}
        </>
      )}
    </div>
  );
}

interface PrioritiesTabProps {
  priorities: Priority[];
  expandedGroups: Set<string>;
  groupFeedback: Record<string, Feedback[]>;
  onToggleGroup: (id: string) => void;
  onExplore: (themeName: string) => void;
  onAddFeedback: (feedback: Feedback) => void;
  isFeedbackInPlayground: (id: string) => boolean;
}

function PrioritiesTab({
  priorities,
  expandedGroups,
  groupFeedback,
  onToggleGroup,
  onExplore,
  onAddFeedback,
  isFeedbackInPlayground,
}: PrioritiesTabProps) {
  if (priorities.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h2>Feature Request Priorities</h2>
          <p className="text-muted">
            Ranked by mentions, sentiment, and urgency
          </p>
        </div>
        <div className="card-body">
          <div className="empty-state">
            <span className="empty-icon">🎯</span>
            <p>
              No priority data available yet. Run analysis on feedback to
              generate priorities.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2>Feature Request Priorities</h2>
        <p className="text-muted">Ranked by mentions, sentiment, and urgency</p>
      </div>
      <div className="card-body">
        {priorities.map((item, index) => {
          const groupId = item.name || item.id || "unknown";
          const isExpanded = expandedGroups.has(groupId);
          const displayName = (item.name || "")
            .replace(/-/g, " ")
            .replace(/\b\w/g, (c: string) => c.toUpperCase());
          const sentimentEmoji =
            item.avg_sentiment > 0.2
              ? "😊"
              : item.avg_sentiment < -0.2
                ? "😞"
                : "😐";

          return (
            <div className="insight-group" key={groupId}>
              <div className="insight-group-header">
                <button
                  className={`collapse-toggle ${isExpanded ? "expanded" : ""}`}
                  onClick={() => onToggleGroup(groupId)}
                >
                  <span className="toggle-icon">{isExpanded ? "▼" : "▶"}</span>
                </button>
                <div className="priority-rank">{index + 1}</div>
                <div className="priority-content">
                  <div className="priority-title">{displayName}</div>
                  <div className="priority-meta">
                    {item.mention_count} mentions • {sentimentEmoji} Avg
                    sentiment: {(item.avg_sentiment || 0).toFixed(2)} • Last:{" "}
                    {item.last_mentioned
                      ? new Date(item.last_mentioned).toLocaleDateString()
                      : "N/A"}
                  </div>
                </div>
                <div className="priority-score" title="Priority Score">
                  {(item.priority_score || 0).toFixed(1)}
                </div>
              </div>
              <div
                className={`insight-group-content ${isExpanded ? "expanded" : ""}`}
              >
                {isExpanded && (
                  <FeedbackRows
                    feedback={groupFeedback[groupId] || []}
                    onAddFeedback={onAddFeedback}
                    isFeedbackInPlayground={isFeedbackInPlayground}
                    onExplore={() => onExplore(groupId)}
                    themeName={displayName}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ThemesTabProps {
  themes: Theme[];
  expandedGroups: Set<string>;
  groupFeedback: Record<string, Feedback[]>;
  onToggleGroup: (id: string) => void;
  onExplore: (themeName: string) => void;
  onAddFeedback: (feedback: Feedback) => void;
  isFeedbackInPlayground: (id: string) => boolean;
}

function ThemesTab({
  themes,
  expandedGroups,
  groupFeedback,
  onToggleGroup,
  onExplore,
  onAddFeedback,
  isFeedbackInPlayground,
}: ThemesTabProps) {
  if (themes.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h2>Theme Analysis</h2>
        </div>
        <div className="card-body">
          <div className="empty-state">
            <span className="empty-icon">🏷️</span>
            <p>No theme data available yet.</p>
          </div>
        </div>
      </div>
    );
  }

  const maxCount = Math.max(...themes.map((t) => t.count || 0));

  return (
    <div className="card">
      <div className="card-header">
        <h2>Theme Analysis</h2>
      </div>
      <div className="card-body">
        {themes.map((theme) => {
          const groupId = theme.name || theme.id || "unknown";
          const isExpanded = expandedGroups.has(groupId);
          const count = theme.count || 0;
          const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
          const color = theme.color || "#6366f1";
          const displayName = (theme.name || theme.id || "")
            .replace(/-/g, " ")
            .replace(/\b\w/g, (c: string) => c.toUpperCase());

          return (
            <div className="insight-group" key={groupId}>
              <div
                className="theme-bar"
                style={{ cursor: "pointer" }}
                onClick={() => onToggleGroup(groupId)}
              >
                <button
                  className={`collapse-toggle ${isExpanded ? "expanded" : ""}`}
                >
                  <span className="toggle-icon">{isExpanded ? "▼" : "▶"}</span>
                </button>
                <div className="theme-bar-name">
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: color,
                      display: "inline-block",
                    }}
                  />
                  {displayName}
                </div>
                <div className="theme-bar-track">
                  <div
                    className="theme-bar-fill"
                    style={{ width: `${percentage}%`, background: color }}
                  />
                </div>
                <div className="theme-bar-count">{count}</div>
              </div>
              <div
                className={`insight-group-content ${isExpanded ? "expanded" : ""}`}
              >
                {isExpanded && (
                  <FeedbackRows
                    feedback={groupFeedback[groupId] || []}
                    onAddFeedback={onAddFeedback}
                    isFeedbackInPlayground={isFeedbackInPlayground}
                    onExplore={() => onExplore(groupId)}
                    themeName={displayName}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface SourcesTabProps {
  sources: any[];
  expandedGroups: Set<string>;
  groupFeedback: Record<string, Feedback[]>;
  onToggleGroup: (id: string) => void;
  onAddFeedback: (feedback: Feedback) => void;
  isFeedbackInPlayground: (id: string) => boolean;
}

function SourcesTab({
  sources,
  expandedGroups,
  groupFeedback,
  onToggleGroup,
  onAddFeedback,
  isFeedbackInPlayground,
}: SourcesTabProps) {
  if (sources.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h2>Feedback by Source</h2>
        </div>
        <div className="card-body">
          <div className="empty-state">
            <span className="empty-icon">📡</span>
            <p>No source data available yet.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2>Feedback by Source</h2>
      </div>
      <div className="card-body">
        {sources.map((source) => {
          const groupId = source.id;
          const isExpanded = expandedGroups.has(groupId);

          return (
            <div className="insight-group" key={groupId}>
              <div
                className="source-item"
                style={{ cursor: "pointer" }}
                onClick={() => onToggleGroup(groupId)}
              >
                <button
                  className={`collapse-toggle ${isExpanded ? "expanded" : ""}`}
                >
                  <span className="toggle-icon">{isExpanded ? "▼" : "▶"}</span>
                </button>
                <div className="source-icon">{source.icon || "📝"}</div>
                <div className="source-content">
                  <div className="source-name">{source.name}</div>
                  <div className="source-meta">
                    Avg sentiment: {(source.avg_sentiment || 0).toFixed(2)}
                  </div>
                </div>
                <div className="source-count">{source.feedback_count || 0}</div>
              </div>
              <div
                className={`insight-group-content ${isExpanded ? "expanded" : ""}`}
              >
                {isExpanded && (
                  <FeedbackRows
                    feedback={groupFeedback[groupId] || []}
                    onAddFeedback={onAddFeedback}
                    isFeedbackInPlayground={isFeedbackInPlayground}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface FeedbackRowsProps {
  feedback: Feedback[];
  onAddFeedback: (feedback: Feedback) => void;
  isFeedbackInPlayground: (id: string) => boolean;
  onExplore?: () => void;
  themeName?: string;
}

function FeedbackRows({
  feedback,
  onAddFeedback,
  isFeedbackInPlayground,
  onExplore,
  themeName,
}: FeedbackRowsProps) {
  if (feedback.length === 0) {
    return (
      <div
        className="loading-feedback"
        style={{ padding: "1rem", textAlign: "center" }}
      >
        Loading feedback...
      </div>
    );
  }

  return (
    <div style={{ padding: "0.5rem" }}>
      {feedback.map((item) => {
        const isInPlayground = isFeedbackInPlayground(item.id);
        return (
          <div className="feedback-row" key={item.id}>
            <button
              className={`feedback-checkbox ${isInPlayground ? "checked" : ""}`}
              onClick={() => onAddFeedback(item)}
              title={
                isInPlayground ? "Remove from playground" : "Add to playground"
              }
            >
              {isInPlayground ? "✓" : "+"}
            </button>
            <div className="feedback-row-content">
              <div className="feedback-row-summary">
                {item.summary || item.content.substring(0, 150)}
              </div>
              <div className="feedback-row-meta">
                <span className="feedback-row-author">
                  👤 {item.author_name || "Anonymous"}
                </span>
                {item.sentiment && (
                  <SentimentBadge sentiment={item.sentiment} />
                )}
              </div>
            </div>
          </div>
        );
      })}
      {onExplore && themeName && (
        <div style={{ padding: "0.5rem", textAlign: "center" }}>
          <button className="btn btn-primary btn-sm" onClick={onExplore}>
            💡 Explore "{themeName}" in Playground
          </button>
        </div>
      )}
    </div>
  );
}

interface MyIdeasTabProps {
  ideas: FeatureSpec[];
  onRefresh: () => void;
}

function MyIdeasTab({ ideas, onRefresh }: MyIdeasTabProps) {
  const handleDeleteIdea = async (id: string) => {
    if (!confirm("Are you sure you want to delete this idea?")) {
      return;
    }
    try {
      await api.deleteFeatureSpec(id);
      onRefresh();
    } catch (error) {
      console.error("Failed to delete idea:", error);
    }
  };

  if (ideas.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h2>My Feature Ideas</h2>
          <p className="text-muted">Your saved feature ideas and notes</p>
        </div>
        <div className="card-body">
          <div className="empty-state">
            <span className="empty-icon">💡</span>
            <p>No feature ideas yet</p>
            <p className="text-muted">
              Go to My Features to create your first feature idea!
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2>My Feature Ideas</h2>
        <p className="text-muted">Your saved feature ideas and notes</p>
      </div>
      <div className="card-body">
        <div className="my-ideas-grid">
          {ideas.map((idea) => (
            <NoteSpecCard
              key={idea.id}
              spec={idea}
              onDelete={() => handleDeleteIdea(idea.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

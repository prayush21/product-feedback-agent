import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { FeedbackCard, ThemeBars } from "../components";
import { Feedback, SummaryData } from "../types";
import ReactMarkdown from "react-markdown";

export function Dashboard() {
  const navigate = useNavigate();
  const [currentDays, setCurrentDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, [currentDays]);

  async function loadDashboardData() {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getSummary(currentDays);
      setSummary(data);
    } catch (err) {
      console.error("Failed to load dashboard:", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  const positivePercentage = summary
    ? Math.round(
        ((summary.sentiment_breakdown?.positive || 0) /
          (summary.analyzed_feedback || 1)) *
          100,
      )
    : 0;

  const urgentCount =
    (summary?.urgency_breakdown?.critical || 0) +
    (summary?.urgency_breakdown?.high || 0);

  const topThemeName = summary?.top_themes?.[0]
    ? summary.top_themes[0].name
        .replace(/-/g, " ")
        .replace(/\b\w/g, (c: string) => c.toUpperCase())
    : "-";

  const handleFeedbackClick = (id: string) => {
    navigate(`/feedback?id=${id}`);
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Dashboard</h1>
        <div className="header-actions">
          <select
            className="select"
            value={currentDays}
            onChange={(e) => setCurrentDays(parseInt(e.target.value))}
          >
            <option value="7">Last 7 days</option>
            <option value="14">Last 14 days</option>
            <option value="30">Last 30 days</option>
          </select>
          <button
            className="btn btn-icon"
            onClick={loadDashboardData}
            title="Refresh"
          >
            🔄
          </button>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">📨</div>
          <div className="metric-content">
            <div className="metric-value">{summary?.total_feedback ?? "-"}</div>
            <div className="metric-label">Total Feedback</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">😊</div>
          <div className="metric-content">
            <div className="metric-value">
              {summary ? `${positivePercentage}% 😊` : "-"}
            </div>
            <div className="metric-label">Avg Sentiment</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">🏷️</div>
          <div className="metric-content">
            <div className="metric-value">{topThemeName}</div>
            <div className="metric-label">Top Theme</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">🚨</div>
          <div className="metric-content">
            <div className="metric-value">{urgentCount}</div>
            <div className="metric-label">Urgent Items</div>
          </div>
        </div>
      </div>

      {/* AI Summary Card */}
      <div className="card ai-summary-card">
        <div className="card-header">
          <h2>🤖 AI Summary</h2>
          {summary?.period && (
            <span className="badge badge-info">
              {summary.period.start} to {summary.period.end}
            </span>
          )}
        </div>
        <div className="card-body">
          <div className="ai-summary-text">
            {summary?.ai_summary ? (
              <ReactMarkdown>{summary.ai_summary}</ReactMarkdown>
            ) : (
              <p>
                No summary available yet. Load mock data and run analysis to
                generate insights.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="dashboard-grid">
        {/* Recent Feedback */}
        <div className="card">
          <div className="card-header">
            <h2>📝 Recent Feedback</h2>
            <a href="#" className="link" onClick={() => navigate("/feedback")}>
              View all →
            </a>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="loading">Loading...</div>
            ) : error ? (
              <div className="empty-state">
                <span className="empty-icon">⚠️</span>
                <p>{error}</p>
              </div>
            ) : !summary?.recent_highlights?.length ? (
              <div className="empty-state">
                <span className="empty-icon">📭</span>
                <p>No feedback yet. Click "Load Mock Data" to get started.</p>
              </div>
            ) : (
              <div className="feedback-list">
                {summary.recent_highlights
                  .slice(0, 5)
                  .map((feedback: Feedback) => (
                    <FeedbackCard
                      key={feedback.id}
                      feedback={feedback}
                      onClick={() => handleFeedbackClick(feedback.id)}
                    />
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Theme Distribution */}
        <div className="card">
          <div className="card-header">
            <h2>🏷️ Theme Distribution</h2>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <ThemeBars themes={summary?.top_themes || []} />
            )}
          </div>
        </div>
      </div>

      {/* Sentiment Breakdown */}
      <div className="card">
        <div className="card-header">
          <h2>📊 Sentiment Breakdown</h2>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="loading">Loading...</div>
          ) : (
            <SentimentBars breakdown={summary?.sentiment_breakdown} />
          )}
        </div>
      </div>
    </div>
  );
}

interface SentimentBarsProps {
  breakdown?: {
    positive: number;
    negative: number;
    neutral: number;
    mixed: number;
  };
}

function SentimentBars({ breakdown }: SentimentBarsProps) {
  if (!breakdown) {
    return (
      <div className="empty-state">
        <p>No sentiment data available</p>
      </div>
    );
  }

  const total =
    breakdown.positive +
      breakdown.negative +
      breakdown.neutral +
      breakdown.mixed || 1;

  const sentiments = [
    { label: "Positive", value: breakdown.positive, className: "positive" },
    { label: "Negative", value: breakdown.negative, className: "negative" },
    { label: "Neutral", value: breakdown.neutral, className: "neutral" },
    { label: "Mixed", value: breakdown.mixed, className: "mixed" },
  ];

  return (
    <div className="sentiment-bars">
      {sentiments.map((sentiment) => {
        const percentage = Math.round((sentiment.value / total) * 100);
        return (
          <div className="sentiment-bar-row" key={sentiment.className}>
            <div className="sentiment-bar-label">{sentiment.label}</div>
            <div className="sentiment-bar-track">
              <div
                className={`sentiment-bar-fill ${sentiment.className}`}
                style={{ width: `${percentage}%` }}
              >
                {percentage > 5 && `${percentage}%`}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

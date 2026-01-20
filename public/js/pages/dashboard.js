// Dashboard Page Module - Maps to pages/Dashboard.tsx in React

import { api } from "../api.js";
import { renderFeedbackList } from "../components/FeedbackCard.js";
import { renderSentimentBars } from "../components/SentimentBadge.js";
import { renderThemeBars } from "../components/ThemeTag.js";

let currentDays = 7;

/**
 * Initialize dashboard page
 */
export async function initDashboard() {
  // Set up event listeners
  const dateRange = document.getElementById("dateRange");
  const refreshBtn = document.getElementById("refreshBtn");

  if (dateRange) {
    dateRange.addEventListener("change", (e) => {
      currentDays = parseInt(e.target.value);
      loadDashboardData();
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", loadDashboardData);
  }

  // Load initial data
  await loadDashboardData();
}

/**
 * Load all dashboard data
 */
export async function loadDashboardData() {
  try {
    // Show loading state
    showLoading(true);

    // Fetch summary data
    const summary = await api.getSummary(currentDays);

    // Update metrics
    updateMetrics(summary);

    // Update AI summary
    updateAISummary(summary);

    // Update recent feedback
    updateRecentFeedback(summary.recent_highlights);

    // Update theme distribution
    updateThemeDistribution(summary.top_themes);

    // Update sentiment bars
    updateSentimentBars(summary.sentiment_breakdown);

    showLoading(false);
  } catch (error) {
    console.error("Failed to load dashboard:", error);
    showError("Failed to load dashboard data");
    showLoading(false);
  }
}

function showLoading(loading) {
  const elements = ["recentFeedback", "themeDistribution", "sentimentBars"];
  elements.forEach((id) => {
    const el = document.getElementById(id);
    if (el && loading) {
      el.innerHTML = '<div class="loading">Loading...</div>';
    }
  });
}

function showError(message) {
  const recentFeedback = document.getElementById("recentFeedback");
  if (recentFeedback) {
    recentFeedback.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">⚠️</span>
        <p>${message}</p>
      </div>
    `;
  }
}

function updateMetrics(summary) {
  const totalFeedback = document.getElementById("totalFeedback");
  const avgSentiment = document.getElementById("avgSentiment");
  const topTheme = document.getElementById("topTheme");
  const urgentCount = document.getElementById("urgentCount");

  if (totalFeedback) {
    totalFeedback.textContent = summary.total_feedback || 0;
  }

  if (avgSentiment) {
    const positive = summary.sentiment_breakdown?.positive || 0;
    const total = summary.analyzed_feedback || 1;
    const percentage = Math.round((positive / total) * 100);
    avgSentiment.textContent = `${percentage}% 😊`;
  }

  if (topTheme && summary.top_themes?.[0]) {
    const name = summary.top_themes[0].name
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    topTheme.textContent = name;
  } else if (topTheme) {
    topTheme.textContent = "-";
  }

  if (urgentCount) {
    const urgent =
      (summary.urgency_breakdown?.critical || 0) +
      (summary.urgency_breakdown?.high || 0);
    urgentCount.textContent = urgent;
  }
}

function updateAISummary(summary) {
  const aiSummary = document.getElementById("aiSummary");
  const summaryPeriod = document.getElementById("summaryPeriod");

  if (aiSummary) {
    aiSummary.textContent =
      summary.ai_summary ||
      "No summary available yet. Load mock data and run analysis to generate insights.";
  }

  if (summaryPeriod && summary.period) {
    summaryPeriod.textContent = `${summary.period.start} to ${summary.period.end}`;
  }
}

function updateRecentFeedback(highlights) {
  const container = document.getElementById("recentFeedback");
  if (!container) return;

  if (!highlights || highlights.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">📭</span>
        <p>No feedback yet. Click "Load Mock Data" to get started.</p>
      </div>
    `;
    return;
  }

  renderFeedbackList(container, highlights, { compact: true });
}

function updateThemeDistribution(themes) {
  const container = document.getElementById("themeDistribution");
  if (!container) return;

  renderThemeBars(container, themes);
}

function updateSentimentBars(breakdown) {
  const container = document.getElementById("sentimentBars");
  if (!container) return;

  if (!breakdown || Object.keys(breakdown).length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No sentiment data yet. Run analysis to generate sentiment scores.</p>
      </div>
    `;
    return;
  }

  renderSentimentBars(container, breakdown);
}

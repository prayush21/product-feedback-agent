// FeedbackCard Component - Maps to components/FeedbackCard.tsx in React

import { createSentimentBadge } from "./SentimentBadge.js";
import { createThemeTag } from "./ThemeTag.js";

/**
 * Creates a feedback card HTML element
 * @param {Object} feedback - Feedback data object
 * @param {Object} options - Rendering options
 * @returns {HTMLElement}
 */
export function createFeedbackCard(feedback, options = {}) {
  const { compact = false, showScore = false } = options;

  const card = document.createElement("div");
  card.className = "feedback-card";
  card.dataset.id = feedback.id;

  const source = feedback.source || {};
  const createdDate = new Date(feedback.created_at).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    },
  );

  const truncatedContent =
    feedback.content.length > 200
      ? feedback.content.substring(0, 200) + "..."
      : feedback.content;

  card.innerHTML = `
    <div class="feedback-card-header">
      <div class="feedback-card-meta">
        <span class="source-badge" style="background-color: ${source.color}20; color: ${source.color}">
          ${source.icon || "📝"} ${source.name || "Unknown"}
        </span>
        ${showScore ? `<span class="search-score">🎯 ${(options.score * 100).toFixed(0)}%</span>` : ""}
      </div>
      <div class="feedback-card-badges">
        ${feedback.sentiment ? createSentimentBadge(feedback.sentiment, feedback.sentiment_score).outerHTML : ""}
        ${feedback.urgency ? createUrgencyBadge(feedback.urgency).outerHTML : ""}
      </div>
    </div>
    <div class="feedback-card-content">
      ${feedback.summary || truncatedContent}
    </div>
    <div class="feedback-card-footer">
      <div class="feedback-card-author">
        <span>👤 ${feedback.author_name || "Anonymous"}</span>
        <span>•</span>
        <span>${createdDate}</span>
      </div>
      <div class="feedback-card-themes" id="themes-${feedback.id}">
        <!-- Themes will be added if available -->
      </div>
    </div>
  `;

  // Add themes if available
  if (feedback.themes && feedback.themes.length > 0) {
    const themesContainer = card.querySelector(`#themes-${feedback.id}`);
    feedback.themes.slice(0, 3).forEach((theme) => {
      const themeTag = createThemeTag(theme.name || theme, theme.color);
      themesContainer.appendChild(themeTag);
    });
  }

  return card;
}

/**
 * Creates an urgency badge
 */
function createUrgencyBadge(urgency) {
  const badge = document.createElement("span");
  badge.className = `urgency-badge ${urgency}`;

  const icons = {
    critical: "🚨",
    high: "⚠️",
    medium: "📌",
    low: "📝",
  };

  badge.innerHTML = `${icons[urgency] || "📝"} ${urgency}`;
  return badge;
}

/**
 * Renders a list of feedback cards into a container
 */
export function renderFeedbackList(container, feedbackItems, options = {}) {
  container.innerHTML = "";

  if (!feedbackItems || feedbackItems.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">📭</span>
        <p>No feedback found</p>
      </div>
    `;
    return;
  }

  feedbackItems.forEach((item) => {
    const card = createFeedbackCard(item.feedback || item, {
      ...options,
      score: item.score,
      showScore: options.showScore && item.score !== undefined,
    });
    container.appendChild(card);
  });
}

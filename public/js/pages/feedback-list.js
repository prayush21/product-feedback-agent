// Feedback List Page Module - Maps to pages/FeedbackList.tsx in React

import { api } from "../api.js";
import { renderFeedbackList } from "../components/FeedbackCard.js";

let currentFilters = {
  source_id: "",
  sentiment: "",
  urgency: "",
  limit: 20,
  offset: 0,
};

let totalFeedback = 0;
let sources = [];

/**
 * Initialize feedback list page
 */
export async function initFeedbackList() {
  // Load sources for filter dropdown
  await loadSources();

  // Set up filter event listeners
  const filterSource = document.getElementById("filterSource");
  const filterSentiment = document.getElementById("filterSentiment");
  const filterUrgency = document.getElementById("filterUrgency");
  const prevPage = document.getElementById("prevPage");
  const nextPage = document.getElementById("nextPage");

  if (filterSource) {
    filterSource.addEventListener("change", (e) => {
      currentFilters.source_id = e.target.value;
      currentFilters.offset = 0;
      loadFeedbackList();
    });
  }

  if (filterSentiment) {
    filterSentiment.addEventListener("change", (e) => {
      currentFilters.sentiment = e.target.value;
      currentFilters.offset = 0;
      loadFeedbackList();
    });
  }

  if (filterUrgency) {
    filterUrgency.addEventListener("change", (e) => {
      currentFilters.urgency = e.target.value;
      currentFilters.offset = 0;
      loadFeedbackList();
    });
  }

  if (prevPage) {
    prevPage.addEventListener("click", () => {
      if (currentFilters.offset >= currentFilters.limit) {
        currentFilters.offset -= currentFilters.limit;
        loadFeedbackList();
      }
    });
  }

  if (nextPage) {
    nextPage.addEventListener("click", () => {
      if (currentFilters.offset + currentFilters.limit < totalFeedback) {
        currentFilters.offset += currentFilters.limit;
        loadFeedbackList();
      }
    });
  }

  // Load initial data
  await loadFeedbackList();
}

/**
 * Load sources for filter dropdown
 */
async function loadSources() {
  try {
    const response = await api.getSources();
    sources = response.data || [];

    const filterSource = document.getElementById("filterSource");
    if (filterSource && sources.length > 0) {
      sources.forEach((source) => {
        const option = document.createElement("option");
        option.value = source.id;
        option.textContent = `${source.icon} ${source.name}`;
        filterSource.appendChild(option);
      });
    }
  } catch (error) {
    console.error("Failed to load sources:", error);
  }
}

/**
 * Load feedback list with current filters
 */
export async function loadFeedbackList() {
  const container = document.getElementById("feedbackList");
  if (!container) return;

  container.innerHTML = '<div class="loading">Loading feedback...</div>';

  try {
    const response = await api.getFeedback(currentFilters);
    const feedbackItems = response.data || [];
    totalFeedback = response.pagination?.total || 0;

    renderFeedbackList(container, feedbackItems);
    updatePagination();

    // Add click handlers for detail view
    container.querySelectorAll(".feedback-card").forEach((card) => {
      card.addEventListener("click", () => {
        showFeedbackDetail(card.dataset.id);
      });
    });
  } catch (error) {
    console.error("Failed to load feedback:", error);
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">⚠️</span>
        <p>Failed to load feedback. Please try again.</p>
      </div>
    `;
  }
}

/**
 * Update pagination controls
 */
function updatePagination() {
  const pageInfo = document.getElementById("pageInfo");
  const prevPage = document.getElementById("prevPage");
  const nextPage = document.getElementById("nextPage");

  const currentPage =
    Math.floor(currentFilters.offset / currentFilters.limit) + 1;
  const totalPages = Math.ceil(totalFeedback / currentFilters.limit) || 1;

  if (pageInfo) {
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  }

  if (prevPage) {
    prevPage.disabled = currentFilters.offset === 0;
  }

  if (nextPage) {
    nextPage.disabled =
      currentFilters.offset + currentFilters.limit >= totalFeedback;
  }
}

/**
 * Show feedback detail in modal
 */
async function showFeedbackDetail(id) {
  const modal = document.getElementById("feedbackModal");
  const modalContent = document.getElementById("modalContent");

  if (!modal || !modalContent) return;

  modalContent.innerHTML = '<div class="loading">Loading...</div>';
  modal.classList.add("active");

  try {
    const feedback = await api.getFeedbackById(id);

    const createdDate = new Date(feedback.created_at).toLocaleString();
    const source = feedback.source || {};

    modalContent.innerHTML = `
      <div class="feedback-detail">
        <div class="feedback-detail-header">
          <span class="source-badge" style="background-color: ${source.color}20; color: ${source.color}">
            ${source.icon || "📝"} ${source.name || "Unknown"}
          </span>
          <span class="text-muted">${createdDate}</span>
        </div>

        <div class="feedback-detail-author">
          <strong>👤 ${feedback.author_name || "Anonymous"}</strong>
          ${feedback.external_url ? `<a href="${feedback.external_url}" target="_blank" class="link">View original →</a>` : ""}
        </div>

        <div class="feedback-detail-content">
          <h4>Content</h4>
          <p>${feedback.content}</p>
        </div>

        ${
          feedback.analyzed_at
            ? `
          <div class="feedback-detail-analysis">
            <h4>AI Analysis</h4>
            
            <div class="analysis-grid">
              <div class="analysis-item">
                <label>Sentiment</label>
                <span class="sentiment-badge ${feedback.sentiment}">
                  ${getSentimentIcon(feedback.sentiment)} ${feedback.sentiment}
                  ${feedback.sentiment_score ? `(${Math.round((feedback.sentiment_score + 1) * 50)}%)` : ""}
                </span>
              </div>
              
              <div class="analysis-item">
                <label>Urgency</label>
                <span class="urgency-badge ${feedback.urgency}">
                  ${getUrgencyIcon(feedback.urgency)} ${feedback.urgency}
                </span>
              </div>
            </div>

            ${
              feedback.summary
                ? `
              <div class="analysis-item">
                <label>Summary</label>
                <p>${feedback.summary}</p>
              </div>
            `
                : ""
            }

            ${
              feedback.themes && feedback.themes.length > 0
                ? `
              <div class="analysis-item">
                <label>Themes</label>
                <div class="theme-tags">
                  ${feedback.themes
                    .map(
                      (t) => `
                    <span class="theme-tag" style="background-color: ${t.color}20; color: ${t.color}">
                      ${t.name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                    </span>
                  `,
                    )
                    .join("")}
                </div>
              </div>
            `
                : ""
            }
          </div>
        `
            : `
          <div class="feedback-detail-analysis">
            <p class="text-muted">Not analyzed yet. Click "Run Analysis" to analyze this feedback.</p>
            <button class="btn btn-primary" onclick="window.analyzeSingle('${id}')">
              🤖 Analyze This Feedback
            </button>
          </div>
        `
        }
      </div>

      <style>
        .feedback-detail-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }
        .feedback-detail-author {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--color-gray-200);
        }
        .feedback-detail-content {
          margin-bottom: 1.5rem;
        }
        .feedback-detail-content h4,
        .feedback-detail-analysis h4 {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-gray-500);
          margin-bottom: 0.5rem;
        }
        .feedback-detail-content p {
          line-height: 1.75;
          white-space: pre-wrap;
        }
        .analysis-grid {
          display: flex;
          gap: 2rem;
          margin-bottom: 1rem;
        }
        .analysis-item {
          margin-bottom: 1rem;
        }
        .analysis-item label {
          display: block;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--color-gray-500);
          margin-bottom: 0.25rem;
        }
        .theme-tags {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
      </style>
    `;
  } catch (error) {
    console.error("Failed to load feedback detail:", error);
    modalContent.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">⚠️</span>
        <p>Failed to load feedback details</p>
      </div>
    `;
  }
}

function getSentimentIcon(sentiment) {
  const icons = { positive: "😊", negative: "😞", neutral: "😐", mixed: "🤔" };
  return icons[sentiment] || "😐";
}

function getUrgencyIcon(urgency) {
  const icons = { critical: "🚨", high: "⚠️", medium: "📌", low: "📝" };
  return icons[urgency] || "📝";
}

// Expose for inline handlers
window.analyzeSingle = async (id) => {
  try {
    await api.analyzeFeedback(id);
    showFeedbackDetail(id); // Refresh
    window.showToast("Analysis complete!", "success");
  } catch (error) {
    window.showToast("Analysis failed", "error");
  }
};

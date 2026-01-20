// Search Page Module - Maps to pages/Search.tsx in React

import { api } from "../api.js";
import { renderFeedbackList } from "../components/FeedbackCard.js";

/**
 * Initialize search page
 */
export async function initSearch() {
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");

  if (searchInput) {
    // Search on Enter key
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        performSearch();
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", performSearch);
  }
}

/**
 * Perform semantic search
 */
async function performSearch() {
  const searchInput = document.getElementById("searchInput");
  const resultsContainer = document.getElementById("searchResults");

  if (!searchInput || !resultsContainer) return;

  const query = searchInput.value.trim();

  if (!query) {
    resultsContainer.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🔍</span>
        <p>Enter a search query to find related feedback</p>
      </div>
    `;
    return;
  }

  resultsContainer.innerHTML = '<div class="loading">Searching...</div>';

  try {
    const response = await api.search(query, 15);
    const results = response.data || [];

    if (results.length === 0) {
      resultsContainer.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">🔍</span>
          <p>No results found for "${query}"</p>
          <p class="text-muted">Try different keywords or check your spelling</p>
        </div>
      `;
      return;
    }

    // Show search info
    const searchInfo = document.createElement("div");
    searchInfo.className = "search-info";
    searchInfo.innerHTML = `
      <p class="text-muted" style="margin-bottom: 1rem;">
        Found ${results.length} results for "<strong>${query}</strong>"
        ${response.search_type === "text" ? " (text search)" : " (semantic search)"}
      </p>
    `;

    resultsContainer.innerHTML = "";
    resultsContainer.appendChild(searchInfo);

    // Render results
    const listContainer = document.createElement("div");
    listContainer.className = "feedback-list";
    resultsContainer.appendChild(listContainer);

    renderFeedbackList(listContainer, results, { showScore: true });

    // Add click handlers for detail view
    listContainer.querySelectorAll(".feedback-card").forEach((card) => {
      card.addEventListener("click", () => {
        showFeedbackModal(card.dataset.id);
      });
    });
  } catch (error) {
    console.error("Search failed:", error);
    resultsContainer.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">⚠️</span>
        <p>Search failed. Please try again.</p>
        <p class="text-muted">${error.message}</p>
      </div>
    `;
  }
}

/**
 * Show feedback detail in modal (reuse from feedback-list)
 */
async function showFeedbackModal(id) {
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
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <span class="source-badge" style="background-color: ${source.color}20; color: ${source.color}">
            ${source.icon || "📝"} ${source.name || "Unknown"}
          </span>
          <span class="text-muted">${createdDate}</span>
        </div>

        <p style="margin-bottom: 1rem;"><strong>👤 ${feedback.author_name || "Anonymous"}</strong></p>

        <div style="margin-bottom: 1.5rem;">
          <h4 style="font-size: 0.875rem; color: var(--color-gray-500); margin-bottom: 0.5rem;">Content</h4>
          <p style="line-height: 1.75; white-space: pre-wrap;">${feedback.content}</p>
        </div>

        ${
          feedback.summary
            ? `
          <div style="margin-bottom: 1rem; padding: 1rem; background: var(--color-gray-50); border-radius: var(--radius-md);">
            <h4 style="font-size: 0.875rem; color: var(--color-gray-500); margin-bottom: 0.5rem;">AI Summary</h4>
            <p>${feedback.summary}</p>
          </div>
        `
            : ""
        }

        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
          ${feedback.sentiment ? `<span class="sentiment-badge ${feedback.sentiment}">${getSentimentIcon(feedback.sentiment)} ${feedback.sentiment}</span>` : ""}
          ${feedback.urgency ? `<span class="urgency-badge ${feedback.urgency}">${getUrgencyIcon(feedback.urgency)} ${feedback.urgency}</span>` : ""}
        </div>
      </div>
    `;
  } catch (error) {
    console.error("Failed to load feedback:", error);
    modalContent.innerHTML = `<p>Failed to load feedback details</p>`;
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

// Insights Page Module - Maps to pages/Insights.tsx in React

import { api } from "../api.js";

/**
 * Initialize insights page
 */
export async function initInsights() {
  // Set up tab event listeners
  const tabs = document.querySelectorAll(".tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      switchTab(tab.dataset.tab);
    });
  });

  // Load initial data
  await loadPriorities();
}

/**
 * Switch between insight tabs
 */
function switchTab(tabName) {
  // Update tab buttons
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === tabName);
  });

  // Update tab content
  document.querySelectorAll(".tab-content").forEach((content) => {
    content.classList.toggle("active", content.id === `tab-${tabName}`);
  });

  // Load data for the selected tab
  switch (tabName) {
    case "priorities":
      loadPriorities();
      break;
    case "themes":
      loadThemesAnalysis();
      break;
    case "sources":
      loadSourcesAnalysis();
      break;
  }
}

/**
 * Load priorities data
 */
async function loadPriorities() {
  const container = document.getElementById("prioritiesList");
  if (!container) return;

  container.innerHTML = '<div class="loading">Loading priorities...</div>';

  try {
    const response = await api.getPriorities();
    const priorities = response.data || [];

    if (priorities.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">🎯</span>
          <p>No priority data available yet. Run analysis on feedback to generate priorities.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = priorities
      .map((item, index) => {
        const displayName = (item.name || item.id)
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

        const sentimentEmoji =
          item.avg_sentiment > 0.2
            ? "😊"
            : item.avg_sentiment < -0.2
              ? "😞"
              : "😐";

        return `
        <div class="priority-item">
          <div class="priority-rank">${index + 1}</div>
          <div class="priority-content">
            <div class="priority-title">${displayName}</div>
            <div class="priority-meta">
              ${item.mention_count} mentions • 
              ${sentimentEmoji} Avg sentiment: ${(item.avg_sentiment || 0).toFixed(2)} •
              Last: ${item.last_mentioned ? new Date(item.last_mentioned).toLocaleDateString() : "N/A"}
            </div>
          </div>
          <div class="priority-score" title="Priority Score">
            ${(item.priority_score || 0).toFixed(1)}
          </div>
        </div>
      `;
      })
      .join("");
  } catch (error) {
    console.error("Failed to load priorities:", error);
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">⚠️</span>
        <p>Failed to load priorities</p>
      </div>
    `;
  }
}

/**
 * Load themes analysis data
 */
async function loadThemesAnalysis() {
  const container = document.getElementById("themesAnalysis");
  if (!container) return;

  container.innerHTML = '<div class="loading">Loading themes...</div>';

  try {
    const response = await api.getThemesAnalysis(30);
    const themes = response.data || [];

    if (themes.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">🏷️</span>
          <p>No theme data available yet.</p>
        </div>
      `;
      return;
    }

    const maxCount = Math.max(...themes.map((t) => t.count || 0));

    container.innerHTML = `
      <div class="themes-table">
        ${themes
          .map((theme) => {
            const count = theme.count || 0;
            const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
            const color = theme.color || "#6366f1";
            const displayName = (theme.name || theme.id)
              .replace(/-/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());

            const sentimentColor =
              theme.avg_sentiment > 0.2
                ? "var(--color-positive)"
                : theme.avg_sentiment < -0.2
                  ? "var(--color-negative)"
                  : "var(--color-neutral)";

            return `
            <div class="theme-analysis-row">
              <div class="theme-info">
                <span class="theme-color" style="background: ${color};"></span>
                <span class="theme-name">${displayName}</span>
              </div>
              <div class="theme-bar-container">
                <div class="theme-bar-track">
                  <div class="theme-bar-fill" style="width: ${percentage}%; background: ${color};"></div>
                </div>
              </div>
              <div class="theme-stats">
                <span class="theme-count">${count}</span>
                <span class="theme-sentiment" style="color: ${sentimentColor}">
                  ${(theme.avg_sentiment || 0).toFixed(2)}
                </span>
                ${theme.critical_count > 0 ? `<span class="urgency-badge critical">${theme.critical_count} 🚨</span>` : ""}
              </div>
            </div>
          `;
          })
          .join("")}
      </div>

      <style>
        .themes-table {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .theme-analysis-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem;
          background: var(--color-gray-50);
          border-radius: var(--radius-md);
        }
        .theme-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: 180px;
        }
        .theme-color {
          width: 12px;
          height: 12px;
          border-radius: 3px;
        }
        .theme-name {
          font-weight: 500;
          font-size: 0.875rem;
        }
        .theme-bar-container {
          flex: 1;
        }
        .theme-stats {
          display: flex;
          align-items: center;
          gap: 1rem;
          min-width: 150px;
          justify-content: flex-end;
        }
        .theme-count {
          font-weight: 600;
          font-size: 1rem;
          width: 40px;
          text-align: right;
        }
        .theme-sentiment {
          font-size: 0.75rem;
          font-weight: 500;
        }
      </style>
    `;
  } catch (error) {
    console.error("Failed to load themes:", error);
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">⚠️</span>
        <p>Failed to load themes</p>
      </div>
    `;
  }
}

/**
 * Load sources analysis data
 */
async function loadSourcesAnalysis() {
  const container = document.getElementById("sourcesAnalysis");
  if (!container) return;

  container.innerHTML = '<div class="loading">Loading sources...</div>';

  try {
    const response = await api.getSourcesAnalysis();
    const sources = response.data || [];

    if (sources.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">📡</span>
          <p>No source data available yet.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = sources
      .map((source) => {
        const sentimentEmoji =
          source.avg_sentiment > 0.2
            ? "😊"
            : source.avg_sentiment < -0.2
              ? "😞"
              : "😐";

        return `
        <div class="source-item" style="border-left: 4px solid ${source.source_color || "#6366f1"}">
          <div class="source-icon">${source.source_icon || "📝"}</div>
          <div class="source-content">
            <div class="source-name">${source.source_name || "Unknown"}</div>
            <div class="source-meta">
              ${sentimentEmoji} Avg sentiment: ${(source.avg_sentiment || 0).toFixed(2)} •
              ${source.urgent_count || 0} urgent items
            </div>
          </div>
          <div class="source-count">${source.count || 0}</div>
        </div>
      `;
      })
      .join("");
  } catch (error) {
    console.error("Failed to load sources:", error);
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">⚠️</span>
        <p>Failed to load sources</p>
      </div>
    `;
  }
}

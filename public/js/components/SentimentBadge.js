// SentimentBadge Component - Maps to components/SentimentBadge.tsx in React

/**
 * Creates a sentiment badge HTML element
 * @param {string} sentiment - 'positive' | 'negative' | 'neutral' | 'mixed'
 * @param {number} score - Optional sentiment score (-1 to 1)
 * @returns {HTMLElement}
 */
export function createSentimentBadge(sentiment, score = null) {
  const badge = document.createElement("span");
  badge.className = `sentiment-badge ${sentiment}`;

  const icons = {
    positive: "😊",
    negative: "😞",
    neutral: "😐",
    mixed: "🤔",
  };

  const labels = {
    positive: "Positive",
    negative: "Negative",
    neutral: "Neutral",
    mixed: "Mixed",
  };

  const icon = icons[sentiment] || "😐";
  const label = labels[sentiment] || sentiment;

  if (score !== null && score !== undefined) {
    const scorePercent = Math.round((score + 1) * 50); // Convert -1..1 to 0..100
    badge.innerHTML = `${icon} ${label} (${scorePercent}%)`;
  } else {
    badge.innerHTML = `${icon} ${label}`;
  }

  return badge;
}

/**
 * Returns the CSS color for a sentiment
 */
export function getSentimentColor(sentiment) {
  const colors = {
    positive: "var(--color-positive)",
    negative: "var(--color-negative)",
    neutral: "var(--color-neutral)",
    mixed: "var(--color-mixed)",
  };
  return colors[sentiment] || colors.neutral;
}

/**
 * Renders a sentiment breakdown as horizontal bars
 */
export function renderSentimentBars(container, breakdown) {
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);

  if (total === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No sentiment data available</p>
      </div>
    `;
    return;
  }

  const sentiments = ["positive", "negative", "neutral", "mixed"];
  const icons = {
    positive: "😊",
    negative: "😞",
    neutral: "😐",
    mixed: "🤔",
  };

  container.innerHTML = sentiments
    .map((sentiment) => {
      const count = breakdown[sentiment] || 0;
      const percentage = Math.round((count / total) * 100);

      return `
      <div class="sentiment-bar-row">
        <span class="sentiment-bar-label">${icons[sentiment]} ${sentiment}</span>
        <div class="sentiment-bar-track">
          <div class="sentiment-bar-fill ${sentiment}" style="width: ${percentage}%">
            ${percentage > 10 ? count : ""}
          </div>
        </div>
        <span style="width: 50px; text-align: right; font-weight: 600;">${count}</span>
      </div>
    `;
    })
    .join("");
}

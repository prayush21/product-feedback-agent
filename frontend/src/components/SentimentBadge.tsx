interface SentimentBadgeProps {
  sentiment: "positive" | "negative" | "neutral" | "mixed";
  score?: number | null;
}

const icons: Record<string, string> = {
  positive: "😊",
  negative: "😞",
  neutral: "😐",
  mixed: "🤔",
};

const labels: Record<string, string> = {
  positive: "Positive",
  negative: "Negative",
  neutral: "Neutral",
  mixed: "Mixed",
};

export function SentimentBadge({ sentiment, score }: SentimentBadgeProps) {
  const icon = icons[sentiment] || "😐";
  const label = labels[sentiment] || sentiment;

  return (
    <span className={`sentiment-badge ${sentiment}`}>
      {icon} {label}
      {score !== null &&
        score !== undefined &&
        ` (${Math.round((score + 1) * 50)}%)`}
    </span>
  );
}

export function getSentimentColor(sentiment: string): string {
  const colors: Record<string, string> = {
    positive: "var(--color-positive)",
    negative: "var(--color-negative)",
    neutral: "var(--color-neutral)",
    mixed: "var(--color-mixed)",
  };
  return colors[sentiment] || colors.neutral;
}

export function getSentimentIcon(sentiment: string): string {
  return icons[sentiment] || "😐";
}

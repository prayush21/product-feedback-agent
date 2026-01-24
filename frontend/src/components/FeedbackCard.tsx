import { Feedback } from "../types";
import { SentimentBadge } from "./SentimentBadge";
import { UrgencyBadge } from "./UrgencyBadge";
import { ThemeTag } from "./ThemeTag";

interface FeedbackCardProps {
  feedback: Feedback;
  showScore?: boolean;
  onClick?: () => void;
}

export function FeedbackCard({
  feedback,
  showScore = false,
  onClick,
}: FeedbackCardProps) {
  const source = feedback.source || {
    icon: "📝",
    name: "Unknown",
    color: undefined,
  };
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

  return (
    <div className="feedback-card" onClick={onClick} data-id={feedback.id}>
      <div className="feedback-card-header">
        <div className="feedback-card-meta">
          <span
            className="source-badge"
            style={{
              backgroundColor: source.color ? `${source.color}20` : undefined,
              color: source.color || undefined,
            }}
          >
            {source.icon || "📝"} {source.name || "Unknown"}
          </span>
          {showScore && feedback.score !== undefined && (
            <span className="search-score">
              🎯 {Math.round(feedback.score * 100)}%
            </span>
          )}
        </div>
        <div className="feedback-card-badges">
          {feedback.sentiment && (
            <SentimentBadge
              sentiment={feedback.sentiment}
              score={feedback.sentiment_score}
            />
          )}
          {feedback.urgency && <UrgencyBadge urgency={feedback.urgency} />}
        </div>
      </div>
      <div className="feedback-card-content">
        {feedback.summary || truncatedContent}
      </div>
      <div className="feedback-card-footer">
        <div className="feedback-card-author">
          <span>👤 {feedback.author_name || "Anonymous"}</span>
          <span>•</span>
          <span>{createdDate}</span>
        </div>
        <div className="feedback-card-themes">
          {feedback.themes?.slice(0, 3).map((theme, index) => (
            <ThemeTag
              key={theme.name || theme.id || index}
              name={theme.name || String(theme)}
              color={theme.color}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface FeedbackListProps {
  feedback: Feedback[];
  showScore?: boolean;
  onItemClick?: (id: string) => void;
}

export function FeedbackList({
  feedback,
  showScore = false,
  onItemClick,
}: FeedbackListProps) {
  if (!feedback || feedback.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">📭</span>
        <p>No feedback to display</p>
      </div>
    );
  }

  return (
    <div className="feedback-list">
      {feedback.map((item) => (
        <FeedbackCard
          key={item.id}
          feedback={item}
          showScore={showScore}
          onClick={() => onItemClick?.(item.id)}
        />
      ))}
    </div>
  );
}

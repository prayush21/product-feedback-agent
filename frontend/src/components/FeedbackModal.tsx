import { Feedback } from "../types";
import { SentimentBadge } from "./SentimentBadge";
import { UrgencyBadge } from "./UrgencyBadge";

interface FeedbackModalProps {
  feedback: Feedback | null;
  isOpen: boolean;
  onClose: () => void;
}

export function FeedbackModal({
  feedback,
  isOpen,
  onClose,
}: FeedbackModalProps) {
  if (!isOpen || !feedback) return null;

  const createdDate = new Date(feedback.created_at).toLocaleString();
  const source = feedback.source || {
    icon: "📝",
    name: "Unknown",
    color: undefined,
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Feedback Details</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div className="feedback-detail">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
              }}
            >
              <span
                className="source-badge"
                style={{
                  backgroundColor: source.color
                    ? `${source.color}20`
                    : undefined,
                  color: source.color || undefined,
                }}
              >
                {source.icon || "📝"} {source.name || "Unknown"}
              </span>
              <span className="text-muted">{createdDate}</span>
            </div>

            <p style={{ marginBottom: "1rem" }}>
              <strong>👤 {feedback.author_name || "Anonymous"}</strong>
            </p>

            <div style={{ marginBottom: "1.5rem" }}>
              <h4
                style={{
                  fontSize: "0.875rem",
                  color: "var(--color-gray-500)",
                  marginBottom: "0.5rem",
                }}
              >
                Content
              </h4>
              <p style={{ lineHeight: 1.75, whiteSpace: "pre-wrap" }}>
                {feedback.content}
              </p>
            </div>

            {feedback.summary && (
              <div
                style={{
                  marginBottom: "1rem",
                  padding: "1rem",
                  background: "var(--color-gray-50)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <h4
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--color-gray-500)",
                    marginBottom: "0.5rem",
                  }}
                >
                  AI Summary
                </h4>
                <p>{feedback.summary}</p>
              </div>
            )}

            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {feedback.sentiment && (
                <SentimentBadge
                  sentiment={feedback.sentiment}
                  score={feedback.sentiment_score}
                />
              )}
              {feedback.urgency && <UrgencyBadge urgency={feedback.urgency} />}
            </div>

            {feedback.themes && feedback.themes.length > 0 && (
              <div style={{ marginTop: "1rem" }}>
                <h4
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--color-gray-500)",
                    marginBottom: "0.5rem",
                  }}
                >
                  Themes
                </h4>
                <div
                  style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}
                >
                  {feedback.themes.map((theme, index) => (
                    <span
                      key={theme.name || index}
                      className="theme-tag"
                      style={
                        theme.color
                          ? {
                              backgroundColor: `${theme.color}20`,
                              color: theme.color,
                            }
                          : undefined
                      }
                    >
                      {(theme.name || String(theme))
                        .replace(/-/g, " ")
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

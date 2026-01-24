import { FeatureSpec } from "../types";
import { usePlayground } from "../context/PlaygroundContext";

interface FeatureSpecCardProps {
  spec: FeatureSpec;
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function FeatureSpecCard({
  spec,
  onClick,
  onEdit,
  onDelete,
}: FeatureSpecCardProps) {
  const { openPlaygroundWithInput } = usePlayground();

  // Strip HTML tags for preview
  const stripHtml = (html: string) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const contentPreview = spec.is_note
    ? stripHtml(spec.requirements || "").substring(0, 120)
    : (spec.requirements || "").substring(0, 120);

  const createdDate = spec.created_at
    ? new Date(spec.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const handlePlayWithIdea = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Get plain text from the content
    const plainText = spec.is_note
      ? stripHtml(spec.requirements || "")
      : spec.requirements || "";
    openPlaygroundWithInput(spec.title + ": " + plainText);
  };

  return (
    <div className="unified-spec-card" onClick={onClick}>
      <div className="unified-spec-header">
        <div className="unified-spec-icon">📝</div>
        <h3 className="unified-spec-title">
          {spec.title || "Untitled Feature"}
        </h3>
      </div>

      <p className="unified-spec-preview">
        {contentPreview}
        {(spec.requirements || "").length > 120 ? "..." : ""}
      </p>

      <div className="unified-spec-footer">
        <span className="unified-spec-date">📅 {createdDate}</span>
        <div className="unified-spec-actions">
          <button
            className="btn btn-primary btn-sm"
            onClick={handlePlayWithIdea}
            title="Play with this idea in the playground"
          >
            <span>💡</span> Play with Idea
          </button>
          {onEdit && (
            <button
              className="btn-icon btn-icon-sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              title="Edit"
            >
              ✏️
            </button>
          )}
          {onDelete && (
            <button
              className="btn-icon btn-icon-sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              title="Delete"
            >
              🗑️
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

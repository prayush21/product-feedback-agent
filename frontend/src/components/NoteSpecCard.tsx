import { FeatureSpec } from "../types";
import { usePlayground } from "../context/PlaygroundContext";
import { ThemeTag } from "./ThemeTag";

interface NoteSpecCardProps {
  spec: FeatureSpec;
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function NoteSpecCard({
  spec,
  onClick,
  onEdit,
  onDelete,
}: NoteSpecCardProps) {
  const { openPlaygroundWithInput } = usePlayground();

  // Strip HTML tags for preview
  const stripHtml = (html: string) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const contentPreview = stripHtml(spec.requirements || "").substring(0, 120);

  const createdDate = spec.created_at
    ? new Date(spec.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const handlePlayWithIdea = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Get plain text from the note content
    const plainText = stripHtml(spec.requirements || "");
    openPlaygroundWithInput(spec.title + ": " + plainText);
  };

  return (
    <div className="note-spec-card" onClick={onClick}>
      <div className="note-spec-header">
        <div className="note-spec-icon">📝</div>
        <h3 className="note-spec-title">{spec.title || "Untitled Idea"}</h3>
      </div>

      <div className="note-spec-themes">
        {spec.theme_ids?.slice(0, 2).map((themeId, index) => (
          <ThemeTag key={themeId || index} name={themeId} />
        ))}
      </div>

      <p className="note-spec-preview">
        {contentPreview}
        {(spec.requirements || "").length > 120 ? "..." : ""}
      </p>

      <div className="note-spec-footer">
        <span className="note-spec-date">📅 {createdDate}</span>
        <div className="note-spec-actions">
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

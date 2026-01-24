import { useState, useRef, useEffect } from "react";
import { FeatureSpec } from "../types";

interface FeatureSpecModalProps {
  isOpen: boolean;
  spec: FeatureSpec | null;
  onClose: () => void;
  onSave: (title: string, content: string) => void;
}

export function FeatureSpecModal({
  isOpen,
  spec,
  onClose,
  onSave,
}: FeatureSpecModalProps) {
  const [title, setTitle] = useState(spec?.title || "");
  const [content, setContent] = useState(spec?.requirements || "");
  const contentEditableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (spec) {
        setTitle(spec.title);
        setContent(spec.requirements);
        if (contentEditableRef.current) {
          contentEditableRef.current.innerHTML = spec.requirements;
        }
      } else {
        setTitle("");
        setContent("");
        if (contentEditableRef.current) {
          contentEditableRef.current.innerHTML = "";
        }
      }
    }
  }, [isOpen, spec]);

  const handleContentChange = () => {
    if (contentEditableRef.current) {
      setContent(contentEditableRef.current.innerHTML);
    }
  };

  const handleSave = () => {
    if (title.trim()) {
      onSave(title.trim(), content);
    }
  };

  const applyFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    contentEditableRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      handleSave();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="note-editor-modal"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="note-editor-header">
          <h2>✏️ {spec ? "Edit Feature" : "New Feature"}</h2>
          <button
            className="btn-icon"
            onClick={onClose}
            title="Close"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="note-editor-body">
          <input
            type="text"
            className="note-title-input"
            placeholder="Feature title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />

          <div className="note-toolbar">
            <button
              className="toolbar-btn"
              onClick={() => applyFormat("bold")}
              title="Bold (Cmd/Ctrl+B)"
            >
              <strong>B</strong>
            </button>
            <button
              className="toolbar-btn"
              onClick={() => applyFormat("italic")}
              title="Italic (Cmd/Ctrl+I)"
            >
              <em>I</em>
            </button>
            <button
              className="toolbar-btn"
              onClick={() => applyFormat("underline")}
              title="Underline (Cmd/Ctrl+U)"
            >
              <u>U</u>
            </button>
            <div className="toolbar-divider" />
            <button
              className="toolbar-btn"
              onClick={() => applyFormat("insertUnorderedList")}
              title="Bullet List"
            >
              •
            </button>
            <button
              className="toolbar-btn"
              onClick={() => applyFormat("insertOrderedList")}
              title="Numbered List"
            >
              1.
            </button>
            <div className="toolbar-divider" />
            <button
              className="toolbar-btn"
              onClick={() => applyFormat("formatBlock", "h2")}
              title="Heading"
            >
              H
            </button>
          </div>

          <div
            ref={contentEditableRef}
            className="note-editor-content"
            contentEditable
            onInput={handleContentChange}
            data-placeholder="Describe your feature idea here..."
          />
        </div>

        <div className="note-editor-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!title.trim()}
          >
            💾 Save
          </button>
        </div>
      </div>
    </div>
  );
}

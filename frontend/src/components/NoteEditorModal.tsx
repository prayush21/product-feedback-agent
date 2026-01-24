import { useState, useRef, useCallback, useEffect } from "react";

interface NoteEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, content: string) => void;
  initialTitle?: string;
  initialContent?: string;
}

export function NoteEditorModal({
  isOpen,
  onClose,
  onSave,
  initialTitle = "",
  initialContent = "",
}: NoteEditorModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && editorRef.current) {
      editorRef.current.innerHTML = initialContent;
    }
  }, [isOpen, initialContent]);

  useEffect(() => {
    setTitle(initialTitle);
  }, [initialTitle]);

  const execCommand = useCallback(
    (command: string, value: string | undefined = undefined) => {
      document.execCommand(command, false, value);
      editorRef.current?.focus();
    },
    [],
  );

  const handleSave = () => {
    const content = editorRef.current?.innerHTML || "";
    if (!title.trim()) {
      alert("Please enter a title for your note");
      return;
    }
    if (!content.trim() || content === "<br>") {
      alert("Please enter some content for your note");
      return;
    }
    onSave(title.trim(), content);
    setTitle("");
    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }
  };

  const handleClose = () => {
    setTitle("");
    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="note-editor-modal" onClick={(e) => e.stopPropagation()}>
        <div className="note-editor-header">
          <h2>💡 New Feature Idea</h2>
          <button className="btn-icon" onClick={handleClose} title="Close">
            <span>✕</span>
          </button>
        </div>

        <div className="note-editor-body">
          <input
            type="text"
            className="note-title-input"
            placeholder="Enter a title for your idea..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />

          <div className="note-toolbar">
            <button
              className="toolbar-btn"
              onClick={() => execCommand("formatBlock", "h2")}
              title="Heading"
            >
              H
            </button>
            <div className="toolbar-divider" />
            <button
              className="toolbar-btn"
              onClick={() => execCommand("bold")}
              title="Bold (Ctrl+B)"
            >
              <strong>B</strong>
            </button>
            <button
              className="toolbar-btn"
              onClick={() => execCommand("italic")}
              title="Italic (Ctrl+I)"
            >
              <em>I</em>
            </button>
            <button
              className="toolbar-btn"
              onClick={() => execCommand("underline")}
              title="Underline (Ctrl+U)"
            >
              <u>U</u>
            </button>
            <div className="toolbar-divider" />
            <button
              className="toolbar-btn"
              onClick={() => execCommand("insertUnorderedList")}
              title="Bullet List"
            >
              •
            </button>
            <button
              className="toolbar-btn"
              onClick={() => execCommand("insertOrderedList")}
              title="Numbered List"
            >
              1.
            </button>
          </div>

          <div
            ref={editorRef}
            className="note-editor-content"
            contentEditable
            data-placeholder="Start writing your feature idea..."
            onKeyDown={(e) => {
              if (e.ctrlKey || e.metaKey) {
                if (e.key === "b") {
                  e.preventDefault();
                  execCommand("bold");
                } else if (e.key === "i") {
                  e.preventDefault();
                  execCommand("italic");
                } else if (e.key === "u") {
                  e.preventDefault();
                  execCommand("underline");
                }
              }
            }}
          />
        </div>

        <div className="note-editor-footer">
          <button className="btn btn-secondary" onClick={handleClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            <span>💾</span> Save Idea
          </button>
        </div>
      </div>
    </div>
  );
}

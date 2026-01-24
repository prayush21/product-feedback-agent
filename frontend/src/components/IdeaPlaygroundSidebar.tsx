import { useState, useRef, useEffect } from "react";
import { usePlayground } from "../context/PlaygroundContext";
import { useToast } from "../context/ToastContext";
import { api } from "../api";
import { Feedback, Message } from "../types";
import { getSentimentIcon } from "./SentimentBadge";
import ReactMarkdown from "react-markdown";

// Helper function to format validator response
function formatValidatorResponse(data: any): string {
  if (typeof data === "string") return data;

  // Handle validator mode response
  if (data.mode === "validator") {
    let message = `### Validation Report\n\n`;
    message += `**Coverage Score:** ${data.coverage_score}%\n\n`;

    if (data.addressed_feedback?.length > 0) {
      message += `#### ✅ Addressed Feedback (${data.addressed_feedback.length})\n`;
      data.addressed_feedback.forEach((item: any, index: number) => {
        message += `${index + 1}. **${item.feedback_id}**: ${item.how_addressed}\n`;
      });
      message += `\n`;
    }

    if (data.unaddressed_feedback?.length > 0) {
      message += `#### ⚠️ Unaddressed Feedback (${data.unaddressed_feedback.length})\n`;
      data.unaddressed_feedback.forEach((item: any, index: number) => {
        message += `${index + 1}. **${item.feedback_id}**: ${item.missing_requirement}\n`;
      });
      message += `\n`;
    }

    if (data.gaps?.length > 0) {
      message += `#### 🔍 Identified Gaps\n`;
      data.gaps.forEach((gap: string, index: number) => {
        message += `${index + 1}. ${gap}\n`;
      });
      message += `\n`;
    }

    if (data.suggestions?.length > 0) {
      message += `#### 💡 Suggestions\n`;
      data.suggestions.forEach((suggestion: string, index: number) => {
        message += `${index + 1}. ${suggestion}\n`;
      });
    }

    return message;
  }

  // Handle sounding board mode response
  if (data.mode === "sounding_board") {
    let message = `### 💭 Sounding Board Analysis\n\n`;

    if (data.creative_suggestions?.length > 0) {
      message += `#### ✨ Creative Suggestions\n`;
      data.creative_suggestions.forEach((suggestion: string, index: number) => {
        message += `${index + 1}. ${suggestion}\n`;
      });
      message += `\n`;
    }

    if (data.alternative_approaches?.length > 0) {
      message += `#### 🔄 Alternative Approaches\n`;
      data.alternative_approaches.forEach((approach: string, index: number) => {
        message += `${index + 1}. ${approach}\n`;
      });
      message += `\n`;
    }

    if (data.enhancement_ideas?.length > 0) {
      message += `#### 💡 Enhancement Ideas\n`;
      data.enhancement_ideas.forEach((idea: string, index: number) => {
        message += `${index + 1}. ${idea}\n`;
      });
      message += `\n`;
    }

    if (data.edge_cases?.length > 0) {
      message += `#### ⚠️ Edge Cases to Consider\n`;
      data.edge_cases.forEach((edgeCase: string, index: number) => {
        message += `${index + 1}. ${edgeCase}\n`;
      });
      message += `\n`;
    }

    if (data.questions_to_explore?.length > 0) {
      message += `#### 🤔 Questions to Explore\n`;
      data.questions_to_explore.forEach((question: string, index: number) => {
        message += `${index + 1}. ${question}\n`;
      });
      message += `\n`;
    }

    if (data.risks_to_consider?.length > 0) {
      message += `#### 🚨 Risks to Consider\n`;
      data.risks_to_consider.forEach((risk: string, index: number) => {
        message += `${index + 1}. ${risk}\n`;
      });
    }

    return message;
  }

  // Fallback for other response formats
  return data.response || data.message || JSON.stringify(data, null, 2);
}

export function IdeaPlaygroundSidebar() {
  const {
    state,
    closePlayground,
    removeFeedback,
    addMessage,
    setAiMode,
    setView,
    setProcessing,
    setHasUnsavedChanges,
    setCurrentInput,
  } = usePlayground();
  const { showToast } = useToast();
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync input value with state.currentInput when it changes
  useEffect(() => {
    if (state.currentInput) {
      setInputValue(state.currentInput);
      // Clear the currentInput from state after using it
      setCurrentInput("");
    }
  }, [state.currentInput, setCurrentInput]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.conversation]);

  const handleClose = () => {
    if (state.hasUnsavedChanges) {
      if (
        !confirm("You have unsaved changes. Are you sure you want to close?")
      ) {
        return;
      }
    }
    closePlayground();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = async () => {
    if (inputValue.trim().length < 20 || state.isProcessing) return;

    const message = inputValue.trim();
    addMessage("user", message);
    setInputValue("");

    // Switch to chat view after first message
    if (state.view === "workspace") {
      setView("chat");
    }

    // Process AI response
    setProcessing(true);
    try {
      const response = await api.validateIdea({
        requirements: message,
        feedback_items: state.selectedFeedback.map((f) => ({
          id: f.id,
          content: f.content,
          sentiment: f.sentiment,
          urgency: f.urgency,
          summary: f.summary,
        })),
        mode: state.aiMode,
      });

      const formattedMessage = formatValidatorResponse(response);
      // Pass the mode from the response to the message
      addMessage("assistant", formattedMessage, response.mode || state.aiMode);
    } catch (error) {
      console.error("AI response failed:", error);
      addMessage(
        "assistant",
        "Sorry, I encountered an error processing your request. Please try again.",
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Intermediate function to process chat content before saving
  // This can be replaced with an AI summarizer later
  const processChatContent = async (
    conversation: Message[],
  ): Promise<{ title: string; requirements: string }> => {
    // For now, generate a simple title and concatenate chat messages as requirements
    // TODO: Replace this with AI summarizer to generate proper title and requirements

    // Generate title from first user message or default
    const firstUserMessage = conversation.find((msg) => msg.role === "user");
    const title = firstUserMessage
      ? firstUserMessage.content.substring(0, 50) +
        (firstUserMessage.content.length > 50 ? "..." : "")
      : `Feature Spec - ${new Date().toLocaleDateString()}`;

    // Format conversation as requirements text
    const requirements = conversation
      .map((msg) => {
        const roleLabel = msg.role === "user" ? "User" : "AI";
        return `[${roleLabel}]: ${msg.content}`;
      })
      .join("\n\n");

    return { title, requirements };
  };

  const handleSaveSpec = async () => {
    if (
      state.conversation.length === 0 &&
      state.selectedFeedback.length === 0
    ) {
      showToast(
        "Nothing to save. Add feedback or start a conversation first.",
        "warning",
      );
      return;
    }

    try {
      // Process chat content through intermediate function
      const { title, requirements } = await processChatContent(
        state.conversation,
      );

      // Prepare conversation data for storage
      const conversationData = state.conversation.map((msg) => ({
        role: msg.role === "user" ? ("user" as const) : ("ai" as const),
        content: msg.content,
        mode: msg.mode,
        timestamp: msg.timestamp,
      }));

      // Create the feature spec via API
      const specData = {
        title,
        requirements: requirements || "No conversation content",
        context_feedback_ids: state.selectedFeedback.map((f) => f.id),
        theme_ids: state.linkedThemes,
        ai_mode: state.aiMode,
        is_note: state.conversation.length === 0, // Mark as note if no conversation
        conversation: conversationData.length > 0 ? conversationData : null,
      };

      await api.createFeatureSpec(specData);

      showToast("Feature spec saved!", "success");
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error("Failed to save feature spec:", error);
      showToast(
        error instanceof Error ? error.message : "Failed to save feature spec",
        "error",
      );
    }
  };

  const themeCount = state.linkedThemes.length;

  return (
    <aside className={`playground-sidebar ${state.isOpen ? "active" : ""}`}>
      {/* Header */}
      <div className="playground-header">
        <div className="playground-title-section">
          <div className="playground-title-wrapper">
            <h2>Idea Playground</h2>
            <div className="playground-badges">
              {themeCount > 0 && (
                <span className="theme-count-badge">
                  {themeCount} theme{themeCount > 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>
          <div className="playground-header-actions">
            <button
              className="btn btn-primary btn-sm"
              onClick={handleSaveSpec}
              disabled={
                state.conversation.length === 0 &&
                state.selectedFeedback.length === 0
              }
            >
              <span>💾</span> Save Spec
            </button>
            <button className="btn-icon" onClick={handleClose} title="Close">
              <span>✕</span>
            </button>
          </div>
        </div>
      </div>

      {/* Workspace */}
      <div className="playground-workspace">
        {state.view === "workspace" ? (
          <WorkspaceView
            selectedFeedback={state.selectedFeedback}
            onRemoveFeedback={removeFeedback}
          />
        ) : (
          <ChatView
            conversation={state.conversation}
            selectedFeedback={state.selectedFeedback}
            isProcessing={state.isProcessing}
            messagesEndRef={messagesEndRef}
          />
        )}
      </div>

      {/* Fixed Input */}
      <div className="playground-fixed-input">
        <div className="input-container">
          <textarea
            className="playground-textarea"
            placeholder="Describe your feature idea or ask a question..."
            maxLength={2000}
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />
          <div className="input-footer">
            <span className="char-counter">{inputValue.length}/2000</span>
            <div className="input-footer-actions">
              <select
                className="select select-sm"
                value={state.aiMode}
                onChange={(e) =>
                  setAiMode(e.target.value as "validator" | "sounding_board")
                }
              >
                <option value="validator">Validator</option>
                <option value="sounding_board">Sounding Board</option>
              </select>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleSubmit}
                disabled={inputValue.trim().length < 20 || state.isProcessing}
              >
                <span>➤</span> Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

interface WorkspaceViewProps {
  selectedFeedback: Feedback[];
  onRemoveFeedback: (id: string) => void;
}

function WorkspaceView({
  selectedFeedback,
  onRemoveFeedback,
}: WorkspaceViewProps) {
  if (selectedFeedback.length === 0) {
    return (
      <div className="feedback-workspace">
        <div className="empty-state">
          <span className="empty-icon">💡</span>
          <p>No feedback selected</p>
          <p className="text-muted">
            Select feedback from Insights or start typing your feature idea
            below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-workspace">
      <div className="workspace-header">
        <div className="feedback-counter">
          <strong>{selectedFeedback.length}</strong>/20 feedback items selected
        </div>
      </div>
      <div className="feedback-list-workspace">
        {selectedFeedback.map((feedback) => (
          <div className="playground-feedback-item" key={feedback.id}>
            <div className="feedback-item-content">
              <div className="feedback-item-header">
                <span className="feedback-author">
                  👤 {feedback.author_name || "Anonymous"}
                </span>
                <div className="feedback-header-actions">
                  {feedback.sentiment && (
                    <span className="sentiment-icon">
                      {getSentimentIcon(feedback.sentiment)}
                    </span>
                  )}
                  <button
                    className="feedback-remove-btn"
                    onClick={() => onRemoveFeedback(feedback.id)}
                    title="Remove from playground"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div className="feedback-content-preview">
                {feedback.summary || feedback.content.substring(0, 150)}
              </div>
              <div className="feedback-item-meta">
                <span className="feedback-date">
                  {new Date(feedback.created_at).toLocaleDateString()}
                </span>
                {feedback.themes?.slice(0, 2).map((theme, index) => (
                  <span className="theme-chip" key={index}>
                    {(theme.name || String(theme))
                      .replace(/-/g, " ")
                      .replace(/\b\w/g, (c) => c.toUpperCase())}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ChatViewProps {
  conversation: Message[];
  selectedFeedback: Feedback[];
  isProcessing: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}

function ChatView({
  conversation,
  selectedFeedback,
  isProcessing,
  messagesEndRef,
}: ChatViewProps) {
  return (
    <div className="chat-interface">
      {/* Context Summary */}
      <div className="chat-context-summary">
        <span className="context-badge">
          💬 {selectedFeedback.length} feedback
        </span>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {conversation.map((message, index) => (
          <div
            key={index}
            className={`chat-message ${message.role === "user" ? "user-message" : "ai-message"}`}
          >
            {message.role === "assistant" && (
              <span
                className={`mode-badge mode-${message.mode || "validator"}`}
              >
                {message.mode === "sounding_board"
                  ? "💭 Sounding Board"
                  : "✓ Validation Report"}
              </span>
            )}
            <div className="message-content">
              {message.role === "assistant" ? (
                <ReactMarkdown>{message.content}</ReactMarkdown>
              ) : (
                message.content
              )}
            </div>
            <span className="message-timestamp">
              {new Date(message.timestamp).toLocaleTimeString()}
            </span>
          </div>
        ))}
        {isProcessing && (
          <div className="chat-message ai-message">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}

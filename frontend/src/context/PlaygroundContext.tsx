import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import {
  Feedback,
  Message,
  Theme,
  PlaygroundState as PlaygroundStateType,
} from "../types";

interface PlaygroundContextType {
  state: PlaygroundStateType;
  openPlayground: (theme?: Theme | null, feedbackItems?: Feedback[]) => void;
  openPlaygroundWithInput: (inputText: string) => void;
  closePlayground: () => void;
  togglePlayground: () => void;
  addFeedback: (feedback: Feedback) => boolean;
  removeFeedback: (feedbackId: string) => void;
  addMessage: (
    role: "user" | "assistant",
    content: string,
    mode?: string,
  ) => void;
  setAiMode: (mode: "validator" | "sounding_board") => void;
  setView: (view: "workspace" | "chat") => void;
  setProcessing: (isProcessing: boolean) => void;
  resetPlayground: () => void;
  setHasUnsavedChanges: (hasChanges: boolean) => void;
  setCurrentInput: (input: string) => void;
}

const initialState: PlaygroundStateType = {
  isOpen: false,
  view: "workspace",
  primaryTheme: null,
  linkedThemes: [],
  selectedFeedback: [],
  conversation: [],
  currentInput: "",
  aiMode: "validator",
  isProcessing: false,
  feedbackPaneVisible: true,
  currentSpecId: null,
  hasUnsavedChanges: false,
  synthesizedRequirements: null,
};

const PlaygroundContext = createContext<PlaygroundContextType | undefined>(
  undefined,
);

export function PlaygroundProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PlaygroundStateType>(initialState);

  const updateLinkedThemes = useCallback((feedback: Feedback[]) => {
    const themeSet = new Set<string>();
    feedback.forEach((f) => {
      if (f.themes) {
        f.themes.forEach((theme) => themeSet.add(theme.name || String(theme)));
      }
    });
    return Array.from(themeSet);
  }, []);

  const openPlayground = useCallback(
    (theme: Theme | null = null, feedbackItems: Feedback[] = []) => {
      setState((prev) => ({
        ...prev,
        isOpen: true,
        primaryTheme: theme,
        selectedFeedback: feedbackItems,
        linkedThemes: updateLinkedThemes(feedbackItems),
        view: "workspace",
      }));
    },
    [updateLinkedThemes],
  );

  const openPlaygroundWithInput = useCallback((inputText: string) => {
    setState((prev) => ({
      ...prev,
      isOpen: true,
      currentInput: inputText,
      view: "workspace",
    }));
  }, []);

  const closePlayground = useCallback(() => {
    setState(initialState);
  }, []);

  const togglePlayground = useCallback(() => {
    setState((prev) => {
      if (prev.isOpen) {
        return initialState;
      }
      return { ...prev, isOpen: true };
    });
  }, []);

  const addFeedback = useCallback(
    (feedback: Feedback): boolean => {
      let added = false;
      setState((prev) => {
        if (prev.selectedFeedback.length >= 20) {
          return prev;
        }
        if (prev.selectedFeedback.find((f) => f.id === feedback.id)) {
          return prev;
        }
        const newFeedback = [...prev.selectedFeedback, feedback];
        added = true;
        return {
          ...prev,
          selectedFeedback: newFeedback,
          linkedThemes: updateLinkedThemes(newFeedback),
          hasUnsavedChanges: true,
        };
      });
      return added;
    },
    [updateLinkedThemes],
  );

  const removeFeedback = useCallback(
    (feedbackId: string) => {
      setState((prev) => {
        const newFeedback = prev.selectedFeedback.filter(
          (f) => f.id !== feedbackId,
        );
        return {
          ...prev,
          selectedFeedback: newFeedback,
          linkedThemes: updateLinkedThemes(newFeedback),
          hasUnsavedChanges: true,
        };
      });
    },
    [updateLinkedThemes],
  );

  const addMessage = useCallback(
    (role: "user" | "assistant", content: string, mode?: string) => {
      const message: Message = {
        role,
        content,
        mode: (mode || "auto") as any,
        timestamp: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        conversation: [...prev.conversation, message],
        hasUnsavedChanges: true,
      }));
    },
    [],
  );

  const setAiMode = useCallback((mode: "validator" | "sounding_board") => {
    setState((prev) => ({ ...prev, aiMode: mode }));
  }, []);

  const setView = useCallback((view: "workspace" | "chat") => {
    setState((prev) => ({ ...prev, view }));
  }, []);

  const setProcessing = useCallback((isProcessing: boolean) => {
    setState((prev) => ({ ...prev, isProcessing }));
  }, []);

  const resetPlayground = useCallback(() => {
    setState(initialState);
  }, []);

  const setHasUnsavedChanges = useCallback((hasChanges: boolean) => {
    setState((prev) => ({ ...prev, hasUnsavedChanges: hasChanges }));
  }, []);

  const setCurrentInput = useCallback((input: string) => {
    setState((prev) => ({ ...prev, currentInput: input }));
  }, []);

  return (
    <PlaygroundContext.Provider
      value={{
        state,
        openPlayground,
        openPlaygroundWithInput,
        closePlayground,
        togglePlayground,
        addFeedback,
        removeFeedback,
        addMessage,
        setAiMode,
        setView,
        setProcessing,
        resetPlayground,
        setHasUnsavedChanges,
        setCurrentInput,
      }}
    >
      {children}
    </PlaygroundContext.Provider>
  );
}

export function usePlayground() {
  const context = useContext(PlaygroundContext);
  if (context === undefined) {
    throw new Error("usePlayground must be used within a PlaygroundProvider");
  }
  return context;
}

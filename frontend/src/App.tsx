import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastProvider, useToast } from "./context/ToastContext";
import { PlaygroundProvider, usePlayground } from "./context/PlaygroundContext";
import { Sidebar } from "./components/Sidebar";
import { IdeaPlaygroundSidebar } from "./components/IdeaPlaygroundSidebar";
import { ToastContainer } from "./components/ToastContainer";
import {
  Dashboard,
  FeedbackListPage,
  Insights,
  Search,
  MyFeatures,
} from "./pages";
import { api } from "./api";

function AppContent() {
  const { showToast } = useToast();
  const { state: playgroundState } = usePlayground();
  const [loadingData, setLoadingData] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    // Check API health on startup
    api
      .health()
      .then((health) => {
        console.log("✅ API connected:", health);
      })
      .catch((error) => {
        console.warn("⚠️ API not available:", error);
        showToast(
          "API connection issue. Some features may not work.",
          "warning",
        );
      });
  }, []);

  const handleLoadData = async () => {
    setLoadingData(true);
    try {
      // Fetch mock data
      const response = await fetch("/data/mock-feedback.json");
      const mockData = await response.json();

      // Import via API
      const result = await api.bulkImportFeedback(mockData);
      showToast(`Loaded ${result.feedback_count} feedback items!`, "success");
    } catch (error: any) {
      console.error("Failed to load mock data:", error);
      showToast("Failed to load mock data: " + error.message, "error");
    } finally {
      setLoadingData(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      // Get stats first
      const stats = await api.getAnalysisStats();

      if (stats.pending === 0) {
        showToast("All feedback is already analyzed!", "info");
        return;
      }

      // Run batch analysis
      const result = await api.batchAnalyze(20);
      showToast(
        `Analyzed ${result.processed} items! (${result.failed} failed)`,
        result.failed > 0 ? "warning" : "success",
      );
    } catch (error: any) {
      console.error("Batch analysis failed:", error);
      showToast("Analysis failed: " + error.message, "error");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="app">
      <Sidebar
        onLoadData={handleLoadData}
        onAnalyze={handleAnalyze}
        loadingData={loadingData}
        analyzing={analyzing}
      />
      <main
        className={`main-content ${playgroundState.isOpen ? "playground-open" : ""}`}
      >
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/feedback" element={<FeedbackListPage />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/search" element={<Search />} />
          <Route path="/my-features" element={<MyFeatures />} />
        </Routes>
      </main>
      <IdeaPlaygroundSidebar />
      <ToastContainer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <PlaygroundProvider>
          <AppContent />
        </PlaygroundProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

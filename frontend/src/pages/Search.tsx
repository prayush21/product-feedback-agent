import { useState } from "react";
import { api } from "../api";
import { FeedbackList, FeedbackModal } from "../components";
import { Feedback } from "../types";

export function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState<string>("");
  const [searched, setSearched] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(
    null,
  );
  const [modalOpen, setModalOpen] = useState(false);

  async function performSearch() {
    if (!query.trim()) {
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const response = await api.search(query, 15);
      // Transform SearchResult[] to Feedback[] with score attached
      const feedbackResults = (response.data || []).map((item: any) => ({
        ...item.feedback,
        score: item.score,
      }));
      setResults(feedbackResults);
      setSearchType(response.search_type || "");
    } catch (error) {
      console.error("Search failed:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      performSearch();
    }
  };

  const handleFeedbackClick = async (id: string) => {
    try {
      const feedbackItem = await api.getFeedbackById(id);
      setSelectedFeedback(feedbackItem);
      setModalOpen(true);
    } catch (error) {
      console.error("Failed to load feedback details:", error);
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Search Feedback</h1>
      </header>

      <div className="search-container">
        <div className="search-box">
          <input
            type="text"
            className="search-input"
            placeholder="Search for feedback (e.g., 'login issues', 'export PDF')..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button className="btn btn-primary" onClick={performSearch}>
            🔍 Search
          </button>
        </div>
        <p className="text-muted">
          Uses AI semantic search to find related feedback across all sources
        </p>
      </div>

      <div className="search-results">
        {loading ? (
          <div className="loading">Searching...</div>
        ) : !searched ? (
          <div className="empty-state">
            <span className="empty-icon">🔍</span>
            <p>Enter a search query to find related feedback</p>
          </div>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🔍</span>
            <p>No results found for "{query}"</p>
            <p className="text-muted">
              Try different keywords or check your spelling
            </p>
          </div>
        ) : (
          <>
            <p className="text-muted" style={{ marginBottom: "1rem" }}>
              Found {results.length} results for "<strong>{query}</strong>"
              {searchType === "text" ? " (text search)" : " (semantic search)"}
            </p>
            <FeedbackList
              feedback={results}
              showScore={true}
              onItemClick={handleFeedbackClick}
            />
          </>
        )}
      </div>

      <FeedbackModal
        feedback={selectedFeedback}
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedFeedback(null);
        }}
      />
    </div>
  );
}

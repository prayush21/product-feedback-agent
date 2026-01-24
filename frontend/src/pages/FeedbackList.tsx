import { useState, useEffect } from "react";
import { api } from "../api";
import { FeedbackList, FeedbackModal } from "../components";
import { Feedback, Source } from "../types";

interface Filters {
  source_id: string;
  sentiment: string;
  urgency: string;
  limit: number;
  offset: number;
}

export function FeedbackListPage() {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalFeedback, setTotalFeedback] = useState(0);
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(
    null,
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    source_id: "",
    sentiment: "",
    urgency: "",
    limit: 20,
    offset: 0,
  });

  useEffect(() => {
    loadSources();
  }, []);

  useEffect(() => {
    loadFeedbackList();
  }, [filters]);

  async function loadSources() {
    try {
      const response = await api.getSources();
      setSources(response.data || []);
    } catch (error) {
      console.error("Failed to load sources:", error);
    }
  }

  async function loadFeedbackList() {
    try {
      setLoading(true);
      const response = await api.getFeedback(filters as any);
      setFeedback(response.data || []);
      setTotalFeedback(response.pagination?.total || 0);
    } catch (error) {
      console.error("Failed to load feedback:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleFilterChange = (key: keyof Filters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      offset: 0, // Reset pagination when filters change
    }));
  };

  const handlePrevPage = () => {
    if (filters.offset >= filters.limit) {
      setFilters((prev) => ({
        ...prev,
        offset: prev.offset - prev.limit,
      }));
    }
  };

  const handleNextPage = () => {
    if (filters.offset + filters.limit < totalFeedback) {
      setFilters((prev) => ({
        ...prev,
        offset: prev.offset + prev.limit,
      }));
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

  const currentPage = Math.floor(filters.offset / filters.limit) + 1;
  const totalPages = Math.ceil(totalFeedback / filters.limit) || 1;

  return (
    <div className="page">
      <header className="page-header">
        <h1>All Feedback</h1>
        <div className="header-actions">
          <select
            className="select"
            value={filters.source_id}
            onChange={(e) => handleFilterChange("source_id", e.target.value)}
          >
            <option value="">All Sources</option>
            {sources.map((source) => (
              <option key={source.id} value={source.id}>
                {source.icon} {source.name}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={filters.sentiment}
            onChange={(e) => handleFilterChange("sentiment", e.target.value)}
          >
            <option value="">All Sentiments</option>
            <option value="positive">Positive</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
            <option value="mixed">Mixed</option>
          </select>
          <select
            className="select"
            value={filters.urgency}
            onChange={(e) => handleFilterChange("urgency", e.target.value)}
          >
            <option value="">All Urgency</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </header>

      {loading ? (
        <div className="loading">Loading feedback...</div>
      ) : (
        <FeedbackList feedback={feedback} onItemClick={handleFeedbackClick} />
      )}

      <div className="pagination">
        <button
          className="btn btn-secondary"
          onClick={handlePrevPage}
          disabled={filters.offset === 0}
        >
          ← Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          className="btn btn-secondary"
          onClick={handleNextPage}
          disabled={filters.offset + filters.limit >= totalFeedback}
        >
          Next →
        </button>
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

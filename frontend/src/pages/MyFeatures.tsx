import { useState, useEffect } from "react";
import { api } from "../api";
import {
  FeatureSpecCard,
  FeatureSpecModal,
  NoteEditorModal,
} from "../components";
import { FeatureSpec } from "../types";
import { useToast } from "../context/ToastContext";

export function MyFeatures() {
  const { showToast } = useToast();
  const [featureSpecs, setFeatureSpecs] = useState<FeatureSpec[]>([]);
  const [filteredSpecs, setFilteredSpecs] = useState<FeatureSpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTheme, setSelectedTheme] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [allThemes, setAllThemes] = useState<string[]>([]);
  const [isNoteEditorOpen, setIsNoteEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<FeatureSpec | null>(null);
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false);
  const [viewingSpec, setViewingSpec] = useState<FeatureSpec | null>(null);

  useEffect(() => {
    loadFeatureSpecs();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [featureSpecs, searchQuery, selectedTheme, sortBy]);

  async function loadFeatureSpecs() {
    try {
      setLoading(true);
      // Try to load from API, fallback to empty array
      try {
        const response = await api.getFeatureSpecs();
        setFeatureSpecs(response.data || []);
      } catch {
        setFeatureSpecs([]);
      }
    } catch (error) {
      console.error("Error loading feature specs:", error);
    } finally {
      setLoading(false);
    }
  }

  function applyFilters() {
    let filtered = [...featureSpecs];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (spec) =>
          spec.title.toLowerCase().includes(query) ||
          spec.requirements.toLowerCase().includes(query),
      );
    }

    // Theme filter
    if (selectedTheme) {
      filtered = filtered.filter(
        (spec) => spec.theme_ids && spec.theme_ids.includes(selectedTheme),
      );
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === "date") {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      } else if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

    setFilteredSpecs(filtered);

    // Update theme list
    const themes = new Set<string>();
    featureSpecs.forEach((spec) => {
      spec.theme_ids?.forEach((theme) => themes.add(theme));
    });
    setAllThemes(Array.from(themes).sort());
  }

  const handleNewFeature = () => {
    setEditingNote(null);
    setIsNoteEditorOpen(true);
  };

  const handleSaveNote = async (title: string, content: string) => {
    try {
      if (editingNote) {
        // Update existing note
        await api.updateFeatureSpec(editingNote.id, {
          title,
          requirements: content,
          is_note: true,
        });
        showToast("Note updated successfully!", "success");
      } else {
        // Create new note
        await api.createFeatureSpec({
          title,
          requirements: content,
          is_note: true,
          theme_ids: [],
          context_feedback_ids: [],
        });
        showToast("Feature idea saved!", "success");
      }
      setIsNoteEditorOpen(false);
      setEditingNote(null);
      loadFeatureSpecs();
    } catch (error) {
      showToast("Failed to save feature idea", "error");
    }
  };

  const handleSaveFeatureSpec = async (title: string, content: string) => {
    try {
      if (viewingSpec) {
        // Update existing spec
        await api.updateFeatureSpec(viewingSpec.id, {
          title,
          requirements: content,
          is_note: viewingSpec.is_note || false,
        });
        showToast("Feature spec updated successfully!", "success");
      }
      setIsFeatureModalOpen(false);
      setViewingSpec(null);
      loadFeatureSpecs();
    } catch (error) {
      showToast("Failed to save feature spec", "error");
    }
  };

  const handleViewSpec = (spec: FeatureSpec) => {
    setViewingSpec(spec);
    if (spec.is_note) {
      setEditingNote(spec);
      setIsNoteEditorOpen(true);
    } else {
      setIsFeatureModalOpen(true);
    }
  };

  const handleDeleteSpec = async (specId: string) => {
    if (!confirm("Are you sure you want to delete this feature spec?")) {
      return;
    }
    try {
      await api.deleteFeatureSpec(specId);
      showToast("Feature spec deleted", "success");
      loadFeatureSpecs();
    } catch (error) {
      showToast("Failed to delete feature spec", "error");
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">Loading feature specs...</div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>My Features</h1>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleNewFeature}>
            <span>➕</span> New Feature Idea
          </button>
        </div>
      </header>

      <div className="my-features-filters">
        <input
          type="text"
          className="search-input"
          placeholder="Search feature specs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          className="select"
          value={selectedTheme}
          onChange={(e) => setSelectedTheme(e.target.value)}
        >
          <option value="">All Themes</option>
          {allThemes.map((theme) => (
            <option key={theme} value={theme}>
              {theme
                .replace(/-/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>
        <select
          className="select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="date">Sort by Date</option>
          <option value="title">Sort by Title</option>
        </select>
      </div>

      <div className="feature-specs-grid">
        {filteredSpecs.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: "1 / -1" }}>
            {featureSpecs.length === 0 ? (
              <>
                <span className="empty-icon">💡</span>
                <p>No feature specs yet</p>
                <p className="text-muted">
                  Start by creating a new feature idea or explore themes in
                  Insights!
                </p>
                <button className="btn btn-primary" onClick={handleNewFeature}>
                  <span>➕</span> New Feature Idea
                </button>
              </>
            ) : (
              <>
                <span className="empty-icon">🔍</span>
                <p>No feature specs match your filters</p>
                <p className="text-muted">
                  Try adjusting your search or filters
                </p>
              </>
            )}
          </div>
        ) : (
          filteredSpecs.map((spec) => (
            <FeatureSpecCard
              key={spec.id}
              spec={spec}
              onClick={() => handleViewSpec(spec)}
              onEdit={() => handleViewSpec(spec)}
              onDelete={() => handleDeleteSpec(spec.id)}
            />
          ))
        )}
      </div>

      <NoteEditorModal
        isOpen={isNoteEditorOpen}
        onClose={() => {
          setIsNoteEditorOpen(false);
          setEditingNote(null);
          setViewingSpec(null);
        }}
        onSave={handleSaveNote}
        initialTitle={editingNote?.title || ""}
        initialContent={editingNote?.requirements || ""}
      />

      <FeatureSpecModal
        isOpen={isFeatureModalOpen}
        spec={viewingSpec}
        onClose={() => {
          setIsFeatureModalOpen(false);
          setViewingSpec(null);
        }}
        onSave={handleSaveFeatureSpec}
      />
    </div>
  );
}

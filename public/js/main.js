// Main Application Module - Maps to main.tsx/App.tsx in React

import { api } from "./api.js";
import { initDashboard, loadDashboardData } from "./pages/dashboard.js";
import { initFeedbackList, loadFeedbackList } from "./pages/feedback-list.js";
import { initInsights } from "./pages/insights.js";
import { initSearch } from "./pages/search.js";

// Current page state
let currentPage = "dashboard";

/**
 * Initialize the application
 */
async function init() {
  console.log("🚀 Initializing Feedback Pulse...");

  // Set up navigation
  setupNavigation();

  // Set up modal
  setupModal();

  // Set up action buttons
  setupActionButtons();

  // Initialize all pages
  await initDashboard();
  await initFeedbackList();
  await initInsights();
  await initSearch();

  // Check API health
  try {
    const health = await api.health();
    console.log("✅ API connected:", health);
  } catch (error) {
    console.warn("⚠️ API not available:", error);
    showToast("API connection issue. Some features may not work.", "warning");
  }

  console.log("✅ Feedback Pulse ready!");
}

/**
 * Set up page navigation
 */
function setupNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  const links = document.querySelectorAll("[data-page]");

  const handleNavigation = (e) => {
    e.preventDefault();
    const page = e.currentTarget.dataset.page;
    navigateTo(page);
  };

  navItems.forEach((item) => {
    item.addEventListener("click", handleNavigation);
  });

  links.forEach((link) => {
    link.addEventListener("click", handleNavigation);
  });

  // Handle browser back/forward
  window.addEventListener("hashchange", () => {
    const page = window.location.hash.slice(1) || "dashboard";
    if (page !== currentPage) {
      navigateTo(page, false);
    }
  });

  // Initial page from hash
  const initialPage = window.location.hash.slice(1) || "dashboard";
  if (initialPage !== "dashboard") {
    navigateTo(initialPage, false);
  }
}

/**
 * Navigate to a page
 */
function navigateTo(page, updateHash = true) {
  currentPage = page;

  // Update nav items
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.page === page);
  });

  // Update pages
  document.querySelectorAll(".page").forEach((pageEl) => {
    pageEl.classList.toggle("active", pageEl.id === `page-${page}`);
  });

  // Update URL hash
  if (updateHash) {
    window.location.hash = page;
  }

  // Trigger page-specific refresh
  switch (page) {
    case "dashboard":
      loadDashboardData();
      break;
    case "feedback":
      loadFeedbackList();
      break;
  }
}

/**
 * Set up modal behavior
 */
function setupModal() {
  const modal = document.getElementById("feedbackModal");
  const closeBtn = document.getElementById("closeModal");

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      modal.classList.remove("active");
    });
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.remove("active");
      }
    });
  }

  // Close modal on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("active")) {
      modal.classList.remove("active");
    }
  });
}

/**
 * Set up action buttons (Load Data, Run Analysis)
 */
function setupActionButtons() {
  const loadDataBtn = document.getElementById("loadDataBtn");
  const analyzeBtn = document.getElementById("analyzeBtn");

  if (loadDataBtn) {
    loadDataBtn.addEventListener("click", loadMockData);
  }

  if (analyzeBtn) {
    analyzeBtn.addEventListener("click", runBatchAnalysis);
  }
}

/**
 * Load mock data from JSON file
 */
async function loadMockData() {
  const btn = document.getElementById("loadDataBtn");
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = "<span>⏳</span> Loading...";
  }

  try {
    // Fetch mock data
    const response = await fetch("/data/mock-feedback.json");
    const mockData = await response.json();

    // Import via API
    const result = await api.bulkImportFeedback(mockData);

    showToast(`Loaded ${result.feedback_count} feedback items!`, "success");

    // Refresh dashboard
    await loadDashboardData();
  } catch (error) {
    console.error("Failed to load mock data:", error);
    showToast("Failed to load mock data: " + error.message, "error");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = "<span>📥</span> Load Mock Data";
    }
  }
}

/**
 * Run batch AI analysis on unprocessed feedback
 */
async function runBatchAnalysis() {
  const btn = document.getElementById("analyzeBtn");
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = "<span>⏳</span> Analyzing...";
  }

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

    // Refresh dashboard
    await loadDashboardData();
  } catch (error) {
    console.error("Batch analysis failed:", error);
    showToast("Analysis failed: " + error.message, "error");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = "<span>🤖</span> Run Analysis";
    }
  }
}

/**
 * Show toast notification
 */
function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    toast.style.animation = "slideIn 0.2s ease reverse";
    setTimeout(() => toast.remove(), 200);
  }, 4000);
}

// Expose showToast globally for inline handlers
window.showToast = showToast;

// Initialize on DOM ready
document.addEventListener("DOMContentLoaded", init);

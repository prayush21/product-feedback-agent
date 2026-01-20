// API Client Module - Easy to migrate to hooks/useApi.ts for React

const API_BASE = "/api";

class ApiClient {
  constructor(baseUrl = API_BASE) {
    this.baseUrl = baseUrl;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  // Feedback endpoints
  async getFeedback(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.append(key, value);
      }
    });
    const query = params.toString() ? `?${params.toString()}` : "";
    return this.request(`/feedback${query}`);
  }

  async getFeedbackById(id) {
    return this.request(`/feedback/${id}`);
  }

  async createFeedback(data) {
    return this.request("/feedback", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async bulkImportFeedback(data) {
    return this.request("/feedback/bulk", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async deleteFeedback(id) {
    return this.request(`/feedback/${id}`, {
      method: "DELETE",
    });
  }

  async getSources() {
    return this.request("/feedback/sources/list");
  }

  async getThemes() {
    return this.request("/feedback/themes/list");
  }

  // Analysis endpoints
  async analyzeFeedback(id) {
    return this.request(`/analyze/${id}`, {
      method: "POST",
    });
  }

  async batchAnalyze(limit = 10) {
    return this.request(`/analyze/batch?limit=${limit}`, {
      method: "POST",
    });
  }

  async getAnalysisStats() {
    return this.request("/analyze/stats");
  }

  // Insights endpoints
  async getSummary(days = 7) {
    return this.request(`/insights/summary?days=${days}`);
  }

  async getThemesAnalysis(days = 30) {
    return this.request(`/insights/themes?days=${days}`);
  }

  async getPriorities() {
    return this.request("/insights/priorities");
  }

  async getSentimentTrend(days = 14) {
    return this.request(`/insights/sentiment-trend?days=${days}`);
  }

  async getSourcesAnalysis() {
    return this.request("/insights/sources");
  }

  // Search endpoints
  async search(query, limit = 10) {
    return this.request(
      `/search?q=${encodeURIComponent(query)}&limit=${limit}`,
    );
  }

  async findSimilar(id, limit = 5) {
    return this.request(`/search/similar/${id}?limit=${limit}`, {
      method: "POST",
    });
  }

  // Health check
  async health() {
    return this.request("/health");
  }
}

// Export singleton instance
export const api = new ApiClient();

// Also export class for testing/custom instances
export { ApiClient };

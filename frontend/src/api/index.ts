// API Client for Feedback Pulse

const API_BASE = "/api";

interface RequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl = API_BASE) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestOptions = {},
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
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
  async getFeedback(filters: Record<string, string | number> = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.append(key, String(value));
      }
    });
    const query = params.toString() ? `?${params.toString()}` : "";
    return this.request<{ data: any[]; pagination?: any }>(`/feedback${query}`);
  }

  async getFeedbackById(id: string) {
    return this.request<any>(`/feedback/${id}`);
  }

  async createFeedback(data: any) {
    return this.request<any>("/feedback", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async bulkImportFeedback(data: any[]) {
    return this.request<{ feedback_count: number }>("/feedback/bulk", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async deleteFeedback(id: string) {
    return this.request<void>(`/feedback/${id}`, {
      method: "DELETE",
    });
  }

  async getSources() {
    return this.request<{ data: any[] }>("/feedback/sources/list");
  }

  async getThemes() {
    return this.request<{ data: any[] }>("/feedback/themes/list");
  }

  async getFeedbackByTheme(themeName: string) {
    return this.request<{ data: any[] }>(
      `/feedback?theme=${encodeURIComponent(themeName)}&limit=500`,
    );
  }

  async getFeedbackBySource(sourceId: string) {
    return this.request<{ data: any[] }>(
      `/feedback?source_id=${encodeURIComponent(sourceId)}&limit=500`,
    );
  }

  // Analysis endpoints
  async analyzeFeedback(id: string) {
    return this.request<any>(`/analyze/${id}`, {
      method: "POST",
    });
  }

  async batchAnalyze(limit = 10) {
    return this.request<{ processed: number; failed: number }>(
      `/analyze/batch?limit=${limit}`,
      {
        method: "POST",
      },
    );
  }

  async getAnalysisStats() {
    return this.request<{ pending: number; analyzed: number }>(
      "/analyze/stats",
    );
  }

  // Insights endpoints
  async getSummary(days = 7) {
    return this.request<any>(`/insights/summary?days=${days}`);
  }

  async getThemesAnalysis(days = 30) {
    return this.request<{ data: any[] }>(`/insights/themes?days=${days}`);
  }

  async getPriorities() {
    return this.request<{ data: any[] }>("/insights/priorities");
  }

  async getSentimentTrend(days = 14) {
    return this.request<{ data: any[] }>(
      `/insights/sentiment-trend?days=${days}`,
    );
  }

  async getSourcesAnalysis() {
    return this.request<{ data: any[] }>("/insights/sources");
  }

  // Search endpoints
  async search(query: string, limit = 10) {
    return this.request<{ data: any[]; search_type: string }>(
      `/search?q=${encodeURIComponent(query)}&limit=${limit}`,
    );
  }

  async findSimilar(id: string, limit = 5) {
    return this.request<{ data: any[] }>(
      `/search/similar/${id}?limit=${limit}`,
      {
        method: "POST",
      },
    );
  }

  // Feature Specs endpoints
  async getFeatureSpecs() {
    return this.request<{ data: any[] }>("/feature-specs");
  }

  async getFeatureSpecById(id: string) {
    return this.request<any>(`/feature-specs/${id}`);
  }

  async createFeatureSpec(data: any) {
    return this.request<any>("/feature-specs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateFeatureSpec(id: string, data: any) {
    return this.request<any>(`/feature-specs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteFeatureSpec(id: string) {
    return this.request<void>(`/feature-specs/${id}`, {
      method: "DELETE",
    });
  }

  // AI Validator endpoints
  async validateIdea(data: {
    requirements: string;
    feedback_items: Array<{
      id: string;
      content: string;
      sentiment?: string;
      urgency?: string;
      summary?: string;
    }>;
    mode: string;
  }) {
    return this.request<any>("/ai/validate-feature", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async synthesizeRequirements(feedbackIds: string[]) {
    return this.request<any>("/ai/synthesize", {
      method: "POST",
      body: JSON.stringify({ feedback_ids: feedbackIds }),
    });
  }

  // Health check
  async health() {
    return this.request<{ status: string }>("/health");
  }
}

// Export singleton instance
export const api = new ApiClient();

// Also export class for testing/custom instances
export { ApiClient };

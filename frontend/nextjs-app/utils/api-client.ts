import axios, { AxiosInstance, AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

class APIClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // ==================== Lumi Lead API ====================

  async generateBriefing(userId: string, timeWindowHours: number = 24) {
    const response = await this.client.post('/api/lead/briefing', {
      userId,
      timeWindowHours,
    });
    return response.data;
  }

  async analyzePR(userId: string, prText: string) {
    const response = await this.client.post('/api/lead/analyze-pr', {
      userId,
      prText,
    });
    return response.data;
  }

  async prepareOneOnOne(userId: string, teamMemberId: string) {
    const response = await this.client.post('/api/lead/one-on-one', {
      userId,
      teamMemberId,
    });
    return response.data;
  }

  async getTeamMembers(userId: string) {
    const response = await this.client.get('/api/lead/team-members', {
      params: { userId },
    });
    return response.data;
  }

  async generateSprintOutlook(userId: string, sprintDays: number = 14) {
    const response = await this.client.post('/api/lead/sprint-outlook', {
      userId,
      sprintDays,
    });
    return response.data;
  }

  async getVelocityTrend(userId: string, days: number = 7) {
    const response = await this.client.get('/api/lead/velocity', {
      params: { userId, days },
    });
    return response.data;
  }

  // ==================== Lumi Care API ====================

  async processCareSession(
    userId: string,
    transcript?: string,
    audioData?: any
  ) {
    const response = await this.client.post('/api/care/session', {
      userId,
      transcript,
      audioData,
    });
    return response.data;
  }

  async getSessionHistory(userId: string, limit: number = 10) {
    const response = await this.client.get('/api/care/session-history', {
      params: { userId, limit },
    });
    return response.data;
  }

  async getMoodTimeline(userId: string, days: number = 30) {
    const response = await this.client.get('/api/care/mood-timeline', {
      params: { userId, days },
    });
    return response.data;
  }

  async logMood(
    userId: string,
    moodLabel: string,
    moodScore: number,
    notes?: string
  ) {
    const response = await this.client.post('/api/care/log-mood', {
      userId,
      moodLabel,
      moodScore,
      notes,
    });
    return response.data;
  }

  async getMoodInsights(userId: string, days: number = 30) {
    const response = await this.client.get('/api/care/mood-insights', {
      params: { userId, days },
    });
    return response.data;
  }

  async getReflections(userId: string, limit: number = 5) {
    const response = await this.client.get('/api/care/reflections', {
      params: { userId, limit },
    });
    return response.data;
  }

  async generateReflection(userId: string, sessionId: string) {
    const response = await this.client.post('/api/care/reflection', {
      userId,
      sessionId,
    });
    return response.data;
  }

  // ==================== Lumi Shop API ====================

  async findGifts(userId: string, query: string, persona?: any) {
    const response = await this.client.post('/api/shop/find-gifts', {
      userId,
      query,
      persona,
    });
    return response.data;
  }

  async buildOutfit(
    userId: string,
    occasion: string,
    climate: string,
    budget: number,
    style?: string
  ) {
    const response = await this.client.post('/api/shop/build-outfit', {
      userId,
      occasion,
      climate,
      budget,
      style,
    });
    return response.data;
  }

  async comparePrice(productQuery: string) {
    const response = await this.client.post('/api/shop/compare-price', {
      productQuery,
    });
    return response.data;
  }

  async getShoppingHistory(userId: string, limit: number = 10) {
    const response = await this.client.get('/api/shop/history', {
      params: { userId, limit },
    });
    return response.data;
  }

  async getPriceHistory(productQuery: string, days: number = 30) {
    const response = await this.client.get('/api/shop/price-history', {
      params: { productQuery, days },
    });
    return response.data;
  }

  // ==================== Health Check ====================

  async healthCheck() {
    const response = await this.client.get('/health');
    return response.data;
  }
}

export const apiClient = new APIClient();
export default apiClient;

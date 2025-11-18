import axios from 'axios';
import { logger } from '../utils/logger';
import { ServiceError } from '../utils/errors';
import { CerebrasRequest, CerebrasResponse } from '../types';

class CerebrasClient {
  private apiKey: string;
  private apiUrl: string;

  constructor() {
    this.apiKey = process.env.CEREBRAS_API_KEY || '';
    this.apiUrl = process.env.CEREBRAS_API_URL || 'https://api.cerebras.ai/v1';

    if (!this.apiKey) {
      logger.warn('Cerebras API key not configured');
    } else {
      logger.info('Cerebras client initialized');
    }
  }

  async complete(request: CerebrasRequest): Promise<CerebrasResponse> {
    const startTime = Date.now();

    try {
      if (!this.apiKey) {
        throw new ServiceError('Cerebras API key not configured');
      }

      logger.debug('Sending request to Cerebras', {
        promptLength: request.prompt.length,
      });

      // TODO: Replace with actual Cerebras API call
      // This is a mock implementation
      logger.warn('Using mock Cerebras implementation');

      const mockResponse: CerebrasResponse = {
        text: this.generateMockResponse(request.prompt),
        usage: {
          promptTokens: Math.floor(request.prompt.length / 4),
          completionTokens: 50,
          totalTokens: Math.floor(request.prompt.length / 4) + 50,
        },
        latency: Date.now() - startTime,
      };

      logger.info('Cerebras request completed', {
        latency: mockResponse.latency,
      });

      return mockResponse;
    } catch (error) {
      logger.error('Cerebras request failed', { error });
      throw new ServiceError('Cerebras inference failed');
    }
  }

  private generateMockResponse(prompt: string): string {
    if (prompt.includes('emotion') || prompt.includes('feeling')) {
      return JSON.stringify({
        emotion: 'neutral',
        confidence: 0.85,
        sentiment: 'calm',
      });
    }

    if (prompt.includes('PR') || prompt.includes('pull request')) {
      return JSON.stringify({
        riskScore: 0.5,
        issues: ['Missing tests', 'Large file changes'],
        confidence: 0.9,
      });
    }

    if (prompt.includes('symptom') || prompt.includes('health')) {
      return JSON.stringify({
        triage: 'low',
        recommendation: 'Monitor symptoms',
        urgency: 'routine',
      });
    }

    return JSON.stringify({
      result: 'Analysis completed',
      confidence: 0.8,
    });
  }

  async detectEmotion(text: string): Promise<{
    emotion: string;
    confidence: number;
    sentiment: string;
  }> {
    const prompt = `Analyze the emotional tone of the following text and return a JSON response with emotion, confidence (0-1), and sentiment:

Text: "${text}"

Response format: {"emotion": "...", "confidence": 0.0, "sentiment": "..."}`;

    const response = await this.complete({
      prompt,
      maxTokens: 100,
      temperature: 0.3,
    });

    try {
      return JSON.parse(response.text);
    } catch {
      return { emotion: 'neutral', confidence: 0.5, sentiment: 'calm' };
    }
  }

  async analyzePRRisk(prText: string): Promise<{
    riskScore: number;
    issues: string[];
    confidence: number;
  }> {
    const prompt = `Analyze this pull request for potential risks and return a JSON response:

PR Content (first 1000 chars):
${prText.slice(0, 1000)}

Response format: {"riskScore": 0.0-1.0, "issues": ["..."], "confidence": 0.0-1.0}`;

    const response = await this.complete({
      prompt,
      maxTokens: 200,
      temperature: 0.2,
    });

    try {
      return JSON.parse(response.text);
    } catch {
      return { riskScore: 0.5, issues: [], confidence: 0.5 };
    }
  }

  async triageSymptom(symptomText: string): Promise<{
    triage: 'low' | 'medium' | 'high';
    recommendation: string;
    urgency: string;
  }> {
    const prompt = `Triage the following symptom description and return a JSON response:

Symptoms: "${symptomText}"

Response format: {"triage": "low|medium|high", "recommendation": "...", "urgency": "..."}`;

    const response = await this.complete({
      prompt,
      maxTokens: 150,
      temperature: 0.2,
    });

    try {
      return JSON.parse(response.text);
    } catch {
      return { triage: 'low', recommendation: 'Monitor symptoms', urgency: 'routine' };
    }
  }
}

export const cerebrasClient = new CerebrasClient();
export default CerebrasClient;

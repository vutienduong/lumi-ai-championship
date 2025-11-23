import axios, { AxiosInstance } from 'axios';

interface CerebrasConfig {
  apiKey: string;
  apiUrl?: string;
}

interface EmotionDetectionResponse {
  label: string;
  confidence: number;
  reasoning: string;
}

interface PRAnalysisResponse {
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  suggestions: string[];
  reasoning: string;
}

export class CerebrasClient {
  private client: AxiosInstance;
  private apiKey: string;

  constructor(config: CerebrasConfig) {
    this.apiKey = config.apiKey;
    this.client = axios.create({
      baseURL: config.apiUrl || 'https://api.cerebras.ai/v1',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 5000, // 5 second timeout for ultra-low latency
    });
  }

  /**
   * Detect emotion from text with ultra-low latency (<500ms target)
   */
  async detectEmotion(text: string): Promise<EmotionDetectionResponse> {
    try {
      const startTime = Date.now();

      const response = await this.client.post('/chat/completions', {
        model: 'llama3.1-8b', // Fast model for low latency
        messages: [
          {
            role: 'system',
            content: `You are an emotion detection AI. Analyze the text and return ONLY a JSON object with this exact format:
{
  "label": "emotion_name",
  "confidence": 0.95,
  "reasoning": "brief explanation"
}

Valid emotions: happy, sad, anxious, stressed, calm, hopeful, neutral, angry, frustrated, excited, content.`,
          },
          {
            role: 'user',
            content: text,
          },
        ],
        temperature: 0.3,
        max_tokens: 150,
        stream: false,
      });

      const latency = Date.now() - startTime;
      console.log(`[Cerebras] Emotion detection latency: ${latency}ms`);

      const content = response.data.choices[0].message.content;
      const result = JSON.parse(content);

      return {
        label: result.label || 'neutral',
        confidence: result.confidence || 0.8,
        reasoning: result.reasoning || 'Analyzed emotional tone',
      };
    } catch (error: any) {
      console.error('[Cerebras] Emotion detection failed:', error.message);
      // Return fallback response
      return {
        label: 'neutral',
        confidence: 0.5,
        reasoning: 'Unable to detect emotion (using fallback)',
      };
    }
  }

  /**
   * Analyze PR risk with ultra-low latency (<500ms target)
   */
  async analyzePRRisk(prData: {
    title: string;
    description: string;
    files: string[];
    linesChanged: number;
  }): Promise<PRAnalysisResponse> {
    try {
      const startTime = Date.now();

      const prompt = `Analyze this PR and return ONLY a JSON object:
Title: ${prData.title}
Description: ${prData.description}
Files: ${prData.files.join(', ')}
Lines Changed: ${prData.linesChanged}

Return format:
{
  "riskScore": 0-10,
  "riskLevel": "low|medium|high",
  "suggestions": ["suggestion1", "suggestion2"],
  "reasoning": "brief explanation"
}`;

      const response = await this.client.post('/chat/completions', {
        model: 'llama3.1-8b',
        messages: [
          {
            role: 'system',
            content: 'You are a code review AI. Analyze PRs for risk and provide suggestions.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 300,
      });

      const latency = Date.now() - startTime;
      console.log(`[Cerebras] PR analysis latency: ${latency}ms`);

      const content = response.data.choices[0].message.content;
      const result = JSON.parse(content);

      return {
        riskScore: result.riskScore || 5,
        riskLevel: result.riskLevel || 'medium',
        suggestions: result.suggestions || [],
        reasoning: result.reasoning || 'Analyzed PR structure',
      };
    } catch (error: any) {
      console.error('[Cerebras] PR analysis failed:', error.message);
      // Return fallback response
      return {
        riskScore: 5,
        riskLevel: 'medium',
        suggestions: ['Review code changes carefully', 'Test thoroughly before merging'],
        reasoning: 'Unable to perform full analysis (using fallback)',
      };
    }
  }

  /**
   * Generate AI completion
   */
  async complete(prompt: string, options?: { maxTokens?: number; temperature?: number }): Promise<string> {
    try {
      const response = await this.client.post('/chat/completions', {
        model: 'llama3.1-8b',
        messages: [{ role: 'user', content: prompt }],
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 500,
      });

      return response.data.choices[0].message.content;
    } catch (error: any) {
      console.error('[Cerebras] Completion failed:', error.message);
      throw new Error('Failed to generate completion');
    }
  }
}

// Singleton instance
let cerebrasClient: CerebrasClient | null = null;

export function getCerebrasClient(): CerebrasClient {
  if (!cerebrasClient) {
    const apiKey = process.env.CEREBRAS_API_KEY || '';
    if (!apiKey) {
      throw new Error('CEREBRAS_API_KEY not configured');
    }

    cerebrasClient = new CerebrasClient({
      apiKey,
      apiUrl: process.env.CEREBRAS_API_URL,
    });
  }

  return cerebrasClient;
}

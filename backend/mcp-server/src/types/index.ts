// User types
export interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Lumi Lead types
export interface WorkEvent {
  id: string;
  userId: string;
  eventType: 'pr' | 'incident' | 'meeting' | 'deployment';
  payload: Record<string, any>;
  createdAt: Date;
}

export interface PRAnalysis {
  summary: string;
  riskScore: number;
  suggestions: string[];
  metadata?: Record<string, any>;
}

export interface DailyBriefing {
  summary: string;
  events: WorkEvent[];
  metrics: {
    prsCount?: number;
    incidentsCount?: number;
    velocity?: number;
  };
  timestamp: Date;
}

// Lumi Care types
export interface CareSession {
  id: string;
  userId: string;
  transcript: string;
  emotionLabel: string;
  summary: string;
  createdAt: Date;
}

export interface MoodEntry {
  id: string;
  userId: string;
  date: Date;
  moodLabel: string;
  moodScore: number;
  notes?: string;
}

export interface CareSessionResponse {
  reply: string;
  emotionLabel: string;
  moodUpdate?: {
    label: string;
    score: number;
  };
}

// Lumi Shop types
export interface ShoppingRequest {
  id: string;
  userId: string;
  query: string;
  persona: ShoppingPersona;
  createdAt: Date;
}

export interface ShoppingPersona {
  recipientAge?: number;
  recipientGender?: string;
  interests?: string[];
  budget?: number;
  occasion?: string;
  style?: string;
}

export interface Product {
  name: string;
  description?: string;
  url?: string;
  price: number;
  currency: string;
  metadata?: Record<string, any>;
}

export interface ShoppingRecommendation {
  products: Product[];
  reasoning: string;
  totalEstimate?: number;
}

// Smart Components types
export interface SmartMemoryEntry {
  namespace: string;
  key: string;
  value: any;
}

export interface SmartSQLQuery {
  query: string;
  params?: any[];
}

export interface SmartBucketFile {
  bucket: string;
  key: string;
  content: Buffer | string;
  contentType: string;
}

// API Response types
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Cerebras types
export interface CerebrasRequest {
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}

export interface CerebrasResponse {
  text: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  latency?: number;
}

// ElevenLabs types
export interface ElevenLabsVoiceRequest {
  text: string;
  voiceId: string;
  modelId?: string;
}

export interface ElevenLabsTranscriptionRequest {
  audioData: Buffer | string;
}

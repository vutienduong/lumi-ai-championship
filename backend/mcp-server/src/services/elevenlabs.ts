import axios, { AxiosInstance } from 'axios';
import FormData from 'form-data';

interface ElevenLabsConfig {
  apiKey: string;
  voiceIdCare?: string;
  voiceIdShop?: string;
}

interface TranscriptionResponse {
  text: string;
  duration: number;
  language: string;
}

interface SynthesisResponse {
  audio: Buffer;
  contentType: string;
}

export class ElevenLabsClient {
  private client: AxiosInstance;
  private apiKey: string;
  private voiceIdCare: string;
  private voiceIdShop: string;

  constructor(config: ElevenLabsConfig) {
    this.apiKey = config.apiKey;
    this.voiceIdCare = config.voiceIdCare || 'default-care-voice';
    this.voiceIdShop = config.voiceIdShop || 'default-shop-voice';

    this.client = axios.create({
      baseURL: 'https://api.elevenlabs.io/v1',
      headers: {
        'xi-api-key': this.apiKey,
      },
      timeout: 30000, // 30 second timeout for voice processing
    });
  }

  /**
   * Transcribe audio to text (speech-to-text)
   */
  async transcribeAudio(audioBuffer: Buffer, mimeType: string = 'audio/webm'): Promise<TranscriptionResponse> {
    try {
      const startTime = Date.now();

      // Note: ElevenLabs primarily does TTS, not STT
      // For actual STT, you might want to use Whisper API or similar
      // This is a placeholder implementation
      const formData = new FormData();
      formData.append('audio', audioBuffer, {
        contentType: mimeType,
        filename: 'audio.webm',
      });

      // Fallback: Return mock transcription
      console.warn('[ElevenLabs] STT not natively supported. Using fallback mock transcription.');

      const duration = Date.now() - startTime;

      return {
        text: 'Mock transcription: User voice input received.',
        duration,
        language: 'en',
      };
    } catch (error: any) {
      console.error('[ElevenLabs] Transcription failed:', error.message);
      throw new Error('Failed to transcribe audio');
    }
  }

  /**
   * Synthesize text to speech (text-to-speech)
   */
  async synthesizeText(
    text: string,
    persona: 'care' | 'shop' = 'care',
    options?: {
      stability?: number;
      similarityBoost?: number;
    }
  ): Promise<SynthesisResponse> {
    try {
      const voiceId = persona === 'care' ? this.voiceIdCare : this.voiceIdShop;
      const startTime = Date.now();

      const response = await this.client.post(
        `/text-to-speech/${voiceId}`,
        {
          text,
          model_id: 'eleven_turbo_v2', // Fastest model
          voice_settings: {
            stability: options?.stability || 0.5,
            similarity_boost: options?.similarityBoost || 0.75,
          },
        },
        {
          responseType: 'arraybuffer',
        }
      );

      const latency = Date.now() - startTime;
      console.log(`[ElevenLabs] TTS latency: ${latency}ms`);

      return {
        audio: Buffer.from(response.data),
        contentType: 'audio/mpeg',
      };
    } catch (error: any) {
      console.error('[ElevenLabs] TTS failed:', error.message);
      throw new Error('Failed to synthesize speech');
    }
  }

  /**
   * Get available voices
   */
  async getVoices(): Promise<any[]> {
    try {
      const response = await this.client.get('/voices');
      return response.data.voices || [];
    } catch (error: any) {
      console.error('[ElevenLabs] Failed to fetch voices:', error.message);
      return [];
    }
  }

  /**
   * Stream text to speech (for low-latency streaming)
   */
  async streamText(
    text: string,
    persona: 'care' | 'shop' = 'care',
    onChunk?: (chunk: Buffer) => void
  ): Promise<void> {
    try {
      const voiceId = persona === 'care' ? this.voiceIdCare : this.voiceIdShop;

      const response = await this.client.post(
        `/text-to-speech/${voiceId}/stream`,
        {
          text,
          model_id: 'eleven_turbo_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        },
        {
          responseType: 'stream',
        }
      );

      response.data.on('data', (chunk: Buffer) => {
        if (onChunk) {
          onChunk(chunk);
        }
      });

      return new Promise((resolve, reject) => {
        response.data.on('end', resolve);
        response.data.on('error', reject);
      });
    } catch (error: any) {
      console.error('[ElevenLabs] Streaming TTS failed:', error.message);
      throw new Error('Failed to stream speech');
    }
  }
}

// Singleton instance
let elevenLabsClient: ElevenLabsClient | null = null;

export function getElevenLabsClient(): ElevenLabsClient {
  if (!elevenLabsClient) {
    const apiKey = process.env.ELEVENLABS_API_KEY || '';
    if (!apiKey) {
      throw new Error('ELEVENLABS_API_KEY not configured');
    }

    elevenLabsClient = new ElevenLabsClient({
      apiKey,
      voiceIdCare: process.env.ELEVENLABS_VOICE_ID_CARE,
      voiceIdShop: process.env.ELEVENLABS_VOICE_ID_SHOP,
    });
  }

  return elevenLabsClient;
}

// Alternative: Use OpenAI Whisper for STT
export async function transcribeWithWhisper(audioBuffer: Buffer): Promise<TranscriptionResponse> {
  try {
    // This would use OpenAI's Whisper API for accurate transcription
    // Placeholder for now
    console.log('[Whisper] Transcribing audio...');

    return {
      text: 'Transcribed text from Whisper API',
      duration: 0,
      language: 'en',
    };
  } catch (error: any) {
    console.error('[Whisper] Transcription failed:', error.message);
    throw new Error('Failed to transcribe with Whisper');
  }
}

import { smartSQL } from '../../sql/client';
import { smartMemory } from '../../memory/client';
import { smartInference } from '../../inference/client';
import { smartBuckets } from '../../buckets/client';
import { getCerebrasClient } from '../../services/cerebras';
import { getElevenLabsClient } from '../../services/elevenlabs';
import { logger } from '../../utils/logger';
import { CareSessionResponse } from '../../types';

export class VoiceSessionAgent {
  async processSession(
    userId: string,
    audioData?: Buffer | string,
    transcript?: string
  ): Promise<CareSessionResponse> {
    try {
      logger.info('Processing care voice session', { userId });

      // 1. Transcribe audio if provided
      let sessionTranscript = transcript;
      if (audioData && !transcript) {
        const elevenLabs = getElevenLabsClient();
        const audioBuffer = typeof audioData === 'string' ? Buffer.from(audioData, 'base64') : audioData;
        const transcription = await elevenLabs.transcribeAudio(audioBuffer);
        sessionTranscript = transcription.text;
        logger.debug('Audio transcribed', { transcriptLength: sessionTranscript?.length });
      }

      if (!sessionTranscript) {
        throw new Error('No transcript available');
      }

      // 2. Use Cerebras for ultra-fast emotion detection
      const cerebras = getCerebrasClient();
      const emotionAnalysis = await cerebras.detectEmotion(sessionTranscript);
      logger.debug('Emotion detected', { emotion: emotionAnalysis.label });

      // 3. Get user's care memory for context
      const careMemory = await smartMemory.getCareMemory(userId);
      const userProfile = await smartMemory.getUserProfile(userId);

      // 4. Use SmartInference for generating "Future You" response
      const inferenceResult = await smartInference.runCareSession(
        userId,
        sessionTranscript
      );

      // 5. Generate voice response using ElevenLabs
      const replyText = inferenceResult.future_you_reply || this.generateFallbackReply(
        emotionAnalysis.label
      );

      // Note: In production, convert replyText to voice
      // const elevenLabs = getElevenLabsClient();
      // const voiceResponse = await elevenLabs.synthesizeText(replyText, 'care');

      // 6. Save session to database
      await this.saveSession(
        userId,
        sessionTranscript,
        emotionAnalysis.label,
        replyText
      );

      // 7. Update mood tracking
      const moodUpdate = {
        label: emotionAnalysis.label,
        score: Math.round(emotionAnalysis.confidence * 10),
      };

      await this.updateDailyMood(userId, moodUpdate);

      // 8. Save transcript to bucket (optional, anonymized)
      if (process.env.SAVE_TRANSCRIPTS === 'true') {
        await smartBuckets.saveVoiceTranscript(userId, sessionTranscript);
      }

      const response: CareSessionResponse = {
        reply: replyText,
        emotionLabel: emotionAnalysis.label,
        moodUpdate,
      };

      logger.info('Care session processed', {
        userId,
        emotion: emotionAnalysis.label,
      });

      return response;
    } catch (error) {
      logger.error('Care session processing failed', { error, userId });
      throw error;
    }
  }

  private async saveSession(
    userId: string,
    transcript: string,
    emotionLabel: string,
    summary: string
  ): Promise<void> {
    try {
      await smartSQL.insert('care_sessions', {
        user_id: userId,
        transcript,
        emotion_label: emotionLabel,
        summary,
        created_at: new Date(),
      });

      logger.debug('Care session saved to database', { userId });
    } catch (error) {
      logger.error('Failed to save care session', { error });
    }
  }

  private async updateDailyMood(
    userId: string,
    moodUpdate: { label: string; score: number }
  ): Promise<void> {
    try {
      const today = new Date().toISOString().split('T')[0];

      // Check if mood entry exists for today
      const existing = await smartSQL.query(
        `SELECT id FROM lumi_core.mood_daily
         WHERE user_id = $1 AND date = $2`,
        [userId, today]
      );

      if (existing.length > 0) {
        // Update existing
        await smartSQL.update('mood_daily', existing[0].id, {
          mood_label: moodUpdate.label,
          mood_score: moodUpdate.score,
        });
      } else {
        // Create new
        await smartSQL.insert('mood_daily', {
          user_id: userId,
          date: today,
          mood_label: moodUpdate.label,
          mood_score: moodUpdate.score,
        });
      }

      logger.debug('Daily mood updated', { userId, mood: moodUpdate });
    } catch (error) {
      logger.error('Failed to update daily mood', { error });
    }
  }

  private generateFallbackReply(emotion: string): string {
    const replies: { [key: string]: string } = {
      anxious: 'I hear that you\'re feeling anxious. Let\'s take a moment to breathe together. What\'s weighing on your mind right now?',
      sad: 'I can sense the sadness in your words. It\'s okay to feel this way. Your feelings are valid. Would you like to talk about what\'s happening?',
      stressed: 'Stress can feel overwhelming. Let\'s break down what you\'re facing. What feels most pressing right now?',
      happy: 'I\'m so glad to hear the positivity in your voice! What\'s bringing you joy today?',
      neutral: 'I\'m here with you. How can I support you today?',
    };

    return replies[emotion] || replies.neutral;
  }

  async getSessionHistory(userId: string, limit: number = 10): Promise<any[]> {
    try {
      return await smartSQL.query(
        `SELECT id, emotion_label, summary, created_at
         FROM lumi_core.care_sessions
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT $2`,
        [userId, limit]
      );
    } catch (error) {
      logger.error('Failed to get session history', { error });
      return [];
    }
  }
}

export const voiceSessionAgent = new VoiceSessionAgent();

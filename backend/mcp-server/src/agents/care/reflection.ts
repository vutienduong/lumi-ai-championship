import { smartSQL } from '../../sql/client';
import { smartMemory } from '../../memory/client';
import { logger } from '../../utils/logger';

interface ReflectionCard {
  id: string;
  userId: string;
  sessionId: string;
  title: string;
  content: string;
  insights: string[];
  createdAt: Date;
}

export class ReflectionAgent {
  async generateReflectionCard(
    userId: string,
    sessionId: string
  ): Promise<ReflectionCard> {
    try {
      logger.info('Generating reflection card', { userId, sessionId });

      // 1. Get session data
      const session = await this.getSession(sessionId);

      if (!session) {
        throw new Error('Session not found');
      }

      // 2. Get user's care memory for context
      const careMemory = await smartMemory.getCareMemory(userId);

      // 3. Generate reflection content
      const reflection = this.createReflection(session, careMemory);

      // 4. Extract insights
      const insights = this.extractInsights(session, careMemory);

      const card: ReflectionCard = {
        id: `reflection-${Date.now()}`,
        userId,
        sessionId,
        title: reflection.title,
        content: reflection.content,
        insights,
        createdAt: new Date(),
      };

      logger.info('Reflection card generated', { userId, sessionId });

      return card;
    } catch (error) {
      logger.error('Failed to generate reflection card', { error, userId });
      throw error;
    }
  }

  private async getSession(sessionId: string): Promise<any> {
    try {
      return await smartSQL.findById('care_sessions', sessionId);
    } catch (error) {
      logger.error('Failed to get session', { error, sessionId });
      return null;
    }
  }

  private createReflection(session: any, careMemory: any): {
    title: string;
    content: string;
  } {
    const emotionLabel = session.emotion_label || 'neutral';

    const titles: { [key: string]: string } = {
      anxious: 'Finding Peace in Uncertainty',
      sad: 'Honoring Your Feelings',
      stressed: 'Building Resilience',
      happy: 'Celebrating Your Joy',
      neutral: 'Reflection and Growth',
    };

    const title = titles[emotionLabel] || titles.neutral;

    // Generate reflection content based on session
    const content = this.generateReflectionContent(session, emotionLabel, careMemory);

    return { title, content };
  }

  private generateReflectionContent(
    session: any,
    emotionLabel: string,
    careMemory: any
  ): string {
    const timestamp = new Date(session.created_at).toLocaleDateString();

    const templates: { [key: string]: string } = {
      anxious: `On ${timestamp}, you shared your concerns with me. Your "Future You" wants you to know:

The anxiety you're feeling is temporary. You've faced uncertainty before and grown stronger. Trust in your resilience.

Remember: You don't have to have all the answers right now. Take it one step at a time.`,

      sad: `On ${timestamp}, you opened up about your sadness. Your "Future You" wants you to remember:

It's okay to feel sad. These feelings are valid and part of being human. By acknowledging them, you're already taking the first step toward healing.

Give yourself permission to feel, and know that brighter days are ahead.`,

      stressed: `On ${timestamp}, you talked about the stress you're experiencing. Your "Future You" wants to remind you:

You are capable of handling more than you think. Break down what feels overwhelming into smaller, manageable pieces.

Don't forget to breathe. You've got this.`,

      happy: `On ${timestamp}, you shared your joy with me. Your "Future You" celebrates with you:

Hold onto this feeling. Remember what brings you joy and make space for more of it in your life.

You deserve this happiness.`,

      neutral: `On ${timestamp}, you took time for reflection. Your "Future You" appreciates your commitment to growth:

Every moment of self-reflection is a step toward becoming the person you want to be. Keep showing up for yourself.`,
    };

    return templates[emotionLabel] || templates.neutral;
  }

  private extractInsights(session: any, careMemory: any): string[] {
    const insights: string[] = [];

    const emotionLabel = session.emotion_label || 'neutral';

    // Add emotion-specific insights
    switch (emotionLabel) {
      case 'anxious':
        insights.push('Notice patterns in what triggers your anxiety');
        insights.push('Practice grounding techniques when feeling overwhelmed');
        break;
      case 'sad':
        insights.push('Allow yourself to process these emotions without judgment');
        insights.push('Reach out to loved ones for support');
        break;
      case 'stressed':
        insights.push('Prioritize your tasks and tackle them one at a time');
        insights.push('Schedule breaks and self-care into your day');
        break;
      case 'happy':
        insights.push('Make note of what brings you joy');
        insights.push('Share your happiness with others');
        break;
      default:
        insights.push('Continue practicing self-awareness');
        insights.push('Regular check-ins help you understand yourself better');
    }

    // Add personalized insight based on care memory
    if (careMemory?.long_term_themes) {
      insights.push(`Remember your journey: ${careMemory.long_term_themes}`);
    }

    return insights;
  }

  async getReflectionHistory(userId: string, limit: number = 5): Promise<any[]> {
    try {
      // Get recent sessions
      const sessions = await smartSQL.query(
        `SELECT id, emotion_label, summary, created_at
         FROM lumi_core.care_sessions
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT $2`,
        [userId, limit]
      );

      // Generate reflection cards for each
      const reflections = await Promise.all(
        sessions.map(async (session) => {
          const card = await this.generateReflectionCard(userId, session.id);
          return card;
        })
      );

      return reflections;
    } catch (error) {
      logger.error('Failed to get reflection history', { error });
      return [];
    }
  }

  async saveReflectionCard(card: ReflectionCard): Promise<void> {
    try {
      // In a real implementation, we might save this to a separate table
      // or update the care memory with key reflections
      logger.info('Saving reflection card', { cardId: card.id });

      // Update care memory with reflection insights
      await smartMemory.update(
        'lumi_care',
        { user_id: card.userId },
        {
          last_reflection: card.content,
          last_reflection_date: card.createdAt,
        }
      );

      logger.info('Reflection card saved', { cardId: card.id });
    } catch (error) {
      logger.error('Failed to save reflection card', { error });
    }
  }
}

export const reflectionAgent = new ReflectionAgent();

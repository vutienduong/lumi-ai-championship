import { smartSQL } from '../../sql/client';
import { logger } from '../../utils/logger';
import { MoodEntry } from '../../types';

interface MoodTimeline {
  entries: MoodEntry[];
  trends: {
    averageScore: number;
    trend: 'improving' | 'declining' | 'stable';
    dominantMood: string;
  };
}

export class MoodTrackingAgent {
  async getMoodTimeline(userId: string, days: number = 30): Promise<MoodTimeline> {
    try {
      logger.info('Getting mood timeline', { userId, days });

      const since = new Date(Date.now() - days * 24 * 3600 * 1000);

      const entries = await smartSQL.query<MoodEntry>(
        `SELECT * FROM lumi_core.mood_daily
         WHERE user_id = $1 AND date >= $2
         ORDER BY date ASC`,
        [userId, since.toISOString().split('T')[0]]
      );

      const trends = this.analyzeTrends(entries);

      logger.info('Mood timeline generated', {
        userId,
        entriesCount: entries.length,
      });

      return { entries, trends };
    } catch (error) {
      logger.error('Failed to get mood timeline', { error, userId });
      throw error;
    }
  }

  private analyzeTrends(entries: MoodEntry[]): {
    averageScore: number;
    trend: 'improving' | 'declining' | 'stable';
    dominantMood: string;
  } {
    if (entries.length === 0) {
      return {
        averageScore: 0,
        trend: 'stable',
        dominantMood: 'neutral',
      };
    }

    // Calculate average score
    const scores = entries.map((e) => e.moodScore);
    const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    // Determine trend
    const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
    const secondHalf = scores.slice(Math.floor(scores.length / 2));

    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    let trend: 'improving' | 'declining' | 'stable' = 'stable';
    const change = secondAvg - firstAvg;

    if (change > 0.5) {
      trend = 'improving';
    } else if (change < -0.5) {
      trend = 'declining';
    }

    // Find dominant mood
    const moodCounts: { [key: string]: number } = {};
    entries.forEach((entry) => {
      moodCounts[entry.moodLabel] = (moodCounts[entry.moodLabel] || 0) + 1;
    });

    const dominantMood = Object.entries(moodCounts)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 'neutral';

    return { averageScore, trend, dominantMood };
  }

  async logMood(
    userId: string,
    moodLabel: string,
    moodScore: number,
    notes?: string
  ): Promise<void> {
    try {
      logger.info('Logging mood', { userId, moodLabel, moodScore });

      const today = new Date().toISOString().split('T')[0];

      // Check if entry exists for today
      const existing = await smartSQL.query(
        `SELECT id FROM lumi_core.mood_daily
         WHERE user_id = $1 AND date = $2`,
        [userId, today]
      );

      if (existing.length > 0) {
        // Update
        await smartSQL.update('mood_daily', existing[0].id, {
          mood_label: moodLabel,
          mood_score: moodScore,
          notes,
        });
      } else {
        // Insert
        await smartSQL.insert('mood_daily', {
          user_id: userId,
          date: today,
          mood_label: moodLabel,
          mood_score: moodScore,
          notes,
        });
      }

      logger.info('Mood logged successfully', { userId });
    } catch (error) {
      logger.error('Failed to log mood', { error, userId });
      throw error;
    }
  }

  async getMoodInsights(userId: string, days: number = 30): Promise<any> {
    try {
      const timeline = await this.getMoodTimeline(userId, days);

      const insights = {
        summary: this.generateSummary(timeline.trends),
        trends: timeline.trends,
        weeklyPattern: this.analyzeWeeklyPattern(timeline.entries),
        recommendations: this.generateRecommendations(timeline.trends),
      };

      return insights;
    } catch (error) {
      logger.error('Failed to get mood insights', { error });
      return null;
    }
  }

  private generateSummary(trends: any): string {
    if (trends.trend === 'improving') {
      return `Your mood has been trending upward over the past month. Your most common mood is "${trends.dominantMood}".`;
    } else if (trends.trend === 'declining') {
      return `Your mood has been trending downward recently. It might be good to check in with yourself or reach out for support.`;
    } else {
      return `Your mood has been relatively stable. Your most common mood is "${trends.dominantMood}".`;
    }
  }

  private analyzeWeeklyPattern(entries: MoodEntry[]): any {
    const dayOfWeekScores: { [key: number]: number[] } = {};

    entries.forEach((entry) => {
      const dayOfWeek = new Date(entry.date).getDay();
      if (!dayOfWeekScores[dayOfWeek]) {
        dayOfWeekScores[dayOfWeek] = [];
      }
      dayOfWeekScores[dayOfWeek].push(entry.moodScore);
    });

    const averageByDay: { [key: string]: number } = {};
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    Object.entries(dayOfWeekScores).forEach(([day, scores]) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      averageByDay[days[parseInt(day)]] = Math.round(avg * 10) / 10;
    });

    return averageByDay;
  }

  private generateRecommendations(trends: any): string[] {
    const recommendations: string[] = [];

    if (trends.averageScore < 5) {
      recommendations.push('Consider scheduling a session to talk about what\'s affecting your mood');
      recommendations.push('Try journaling about your feelings');
    }

    if (trends.trend === 'declining') {
      recommendations.push('Reach out to friends or loved ones for support');
      recommendations.push('Consider professional help if feelings persist');
    }

    if (trends.dominantMood === 'anxious') {
      recommendations.push('Practice breathing exercises or meditation');
      recommendations.push('Try to identify and address sources of anxiety');
    }

    if (recommendations.length === 0) {
      recommendations.push('Keep up the great work maintaining your emotional wellness');
    }

    return recommendations;
  }
}

export const moodTrackingAgent = new MoodTrackingAgent();

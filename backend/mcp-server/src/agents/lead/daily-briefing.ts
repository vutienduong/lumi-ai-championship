import { smartSQL } from '../../sql/client';
import { smartMemory } from '../../memory/client';
import { smartInference } from '../../inference/client';
import { logger } from '../../utils/logger';
import { DailyBriefing, WorkEvent } from '../../types';

export class DailyBriefingAgent {
  async generateBriefing(
    userId: string,
    timeWindowHours: number = 24
  ): Promise<DailyBriefing> {
    try {
      logger.info('Generating daily briefing', { userId, timeWindowHours });

      // 1. Query work events from the time window
      const since = new Date(Date.now() - timeWindowHours * 3600 * 1000);
      const events = await this.getWorkEvents(userId, since);

      logger.debug('Work events retrieved', { count: events.length });

      // 2. Get user profile and preferences
      const userProfile = await smartMemory.getUserProfile(userId);
      const leadMemory = await smartMemory.getLeadMemory(userId);

      // 3. Calculate metrics
      const metrics = this.calculateMetrics(events);

      // 4. Use SmartInference to generate briefing
      const inferenceResult = await smartInference.runLeadBriefing(
        userId,
        timeWindowHours
      );

      // 5. Build briefing
      const briefing: DailyBriefing = {
        summary: inferenceResult.briefing_markdown || this.generateDefaultSummary(events, metrics),
        events,
        metrics,
        timestamp: new Date(),
      };

      logger.info('Daily briefing generated', {
        userId,
        eventCount: events.length,
      });

      return briefing;
    } catch (error) {
      logger.error('Daily briefing generation failed', { error, userId });
      throw error;
    }
  }

  private async getWorkEvents(userId: string, since: Date): Promise<WorkEvent[]> {
    try {
      return await smartSQL.query<WorkEvent>(
        `SELECT * FROM lumi_core.work_events
         WHERE user_id = $1 AND created_at >= $2
         ORDER BY created_at DESC`,
        [userId, since]
      );
    } catch (error) {
      logger.error('Failed to query work events', { error });
      return [];
    }
  }

  private calculateMetrics(events: WorkEvent[]): any {
    const prsCount = events.filter((e) => e.eventType === 'pr').length;
    const incidentsCount = events.filter((e) => e.eventType === 'incident').length;
    const meetingsCount = events.filter((e) => e.eventType === 'meeting').length;
    const deploymentsCount = events.filter((e) => e.eventType === 'deployment').length;

    return {
      prsCount,
      incidentsCount,
      meetingsCount,
      deploymentsCount,
      totalEvents: events.length,
    };
  }

  private generateDefaultSummary(events: WorkEvent[], metrics: any): string {
    const parts: string[] = [];

    parts.push('# Daily Engineering Briefing\n');
    parts.push('## Summary\n');

    if (metrics.prsCount > 0) {
      parts.push(`- ${metrics.prsCount} pull request(s) activity`);
    }

    if (metrics.incidentsCount > 0) {
      parts.push(`- ${metrics.incidentsCount} incident(s) reported`);
    }

    if (metrics.deploymentsCount > 0) {
      parts.push(`- ${metrics.deploymentsCount} deployment(s) completed`);
    }

    if (events.length === 0) {
      parts.push('\nNo significant events in the last 24 hours.');
    }

    parts.push('\n## Recent Activity\n');

    events.slice(0, 5).forEach((event) => {
      const timestamp = new Date(event.createdAt).toLocaleTimeString();
      parts.push(`- [${timestamp}] ${event.eventType}: ${event.payload?.title || 'Event'}`);
    });

    return parts.join('\n');
  }

  async getVelocityTrend(userId: string, days: number = 7): Promise<any> {
    try {
      const since = new Date(Date.now() - days * 24 * 3600 * 1000);
      const events = await this.getWorkEvents(userId, since);

      const dailyCounts: { [key: string]: number } = {};

      events.forEach((event) => {
        const date = new Date(event.createdAt).toISOString().split('T')[0];
        dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      });

      const values = Object.values(dailyCounts);
      const average = values.length > 0
        ? values.reduce((a, b) => a + b, 0) / values.length
        : 0;

      return {
        dailyCounts,
        average,
        trend: this.calculateTrend(values),
      };
    } catch (error) {
      logger.error('Failed to calculate velocity trend', { error });
      return { dailyCounts: {}, average: 0, trend: 0 };
    }
  }

  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;

    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));

    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    return ((secondAvg - firstAvg) / firstAvg) * 100;
  }
}

export const dailyBriefingAgent = new DailyBriefingAgent();

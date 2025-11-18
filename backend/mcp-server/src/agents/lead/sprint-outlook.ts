import { smartSQL } from '../../sql/client';
import { logger } from '../../utils/logger';
import { WorkEvent } from '../../types';

interface SprintOutlook {
  velocity: {
    current: number;
    average: number;
    trend: number; // percentage change
  };
  risks: {
    rolloverRisk: number; // 0-1
    overloadedPeople: string[];
    blockers: string[];
  };
  forecast: {
    estimatedCompletion: string;
    confidence: number; // 0-1
    recommendations: string[];
  };
}

export class SprintOutlookAgent {
  async generateOutlook(userId: string, sprintDays: number = 14): Promise<SprintOutlook> {
    try {
      logger.info('Generating sprint outlook', { userId, sprintDays });

      // 1. Get events for current sprint
      const currentSprintEvents = await this.getSprintEvents(userId, sprintDays);

      // 2. Get historical data for comparison
      const historicalEvents = await this.getHistoricalEvents(userId, sprintDays * 3);

      // 3. Calculate velocity metrics
      const velocity = this.calculateVelocity(currentSprintEvents, historicalEvents);

      // 4. Identify risks
      const risks = await this.identifyRisks(currentSprintEvents, userId);

      // 5. Generate forecast
      const forecast = this.generateForecast(velocity, risks);

      const outlook: SprintOutlook = {
        velocity,
        risks,
        forecast,
      };

      logger.info('Sprint outlook generated', { userId });

      return outlook;
    } catch (error) {
      logger.error('Sprint outlook generation failed', { error, userId });
      throw error;
    }
  }

  private async getSprintEvents(userId: string, days: number): Promise<WorkEvent[]> {
    try {
      const since = new Date(Date.now() - days * 24 * 3600 * 1000);
      return await smartSQL.query<WorkEvent>(
        `SELECT * FROM lumi_core.work_events
         WHERE user_id = $1 AND created_at >= $2
         ORDER BY created_at DESC`,
        [userId, since]
      );
    } catch (error) {
      logger.error('Failed to get sprint events', { error });
      return [];
    }
  }

  private async getHistoricalEvents(userId: string, days: number): Promise<WorkEvent[]> {
    try {
      const since = new Date(Date.now() - days * 24 * 3600 * 1000);
      return await smartSQL.query<WorkEvent>(
        `SELECT * FROM lumi_core.work_events
         WHERE user_id = $1 AND created_at >= $2
         ORDER BY created_at DESC`,
        [userId, since]
      );
    } catch (error) {
      logger.error('Failed to get historical events', { error });
      return [];
    }
  }

  private calculateVelocity(
    currentEvents: WorkEvent[],
    historicalEvents: WorkEvent[]
  ): { current: number; average: number; trend: number } {
    const current = currentEvents.length;

    // Split historical events into periods
    const periodLength = Math.floor(historicalEvents.length / 3);
    const periods = [
      historicalEvents.slice(0, periodLength).length,
      historicalEvents.slice(periodLength, periodLength * 2).length,
      historicalEvents.slice(periodLength * 2).length,
    ];

    const average = periods.reduce((a, b) => a + b, 0) / periods.length;
    const trend = average > 0 ? ((current - average) / average) * 100 : 0;

    return { current, average, trend };
  }

  private async identifyRisks(
    events: WorkEvent[],
    userId: string
  ): Promise<{
    rolloverRisk: number;
    overloadedPeople: string[];
    blockers: string[];
  }> {
    const incidentCount = events.filter((e) => e.eventType === 'incident').length;
    const prCount = events.filter((e) => e.eventType === 'pr').length;

    // Simple rollover risk calculation
    const rolloverRisk = Math.min(incidentCount / 5, 1);

    // Identify overloaded people (simplified)
    const overloadedPeople: string[] = [];
    if (events.length > 50) {
      overloadedPeople.push('Team experiencing high workload');
    }

    // Identify blockers
    const blockers: string[] = [];
    if (incidentCount > 3) {
      blockers.push('Multiple incidents may be blocking progress');
    }

    return { rolloverRisk, overloadedPeople, blockers };
  }

  private generateForecast(
    velocity: any,
    risks: any
  ): {
    estimatedCompletion: string;
    confidence: number;
    recommendations: string[];
  } {
    const recommendations: string[] = [];

    if (velocity.trend < -10) {
      recommendations.push('Velocity is declining - consider reducing scope or adding resources');
    } else if (velocity.trend > 20) {
      recommendations.push('Velocity is increasing - good momentum, maintain focus');
    }

    if (risks.rolloverRisk > 0.5) {
      recommendations.push('High rollover risk - prioritize critical items');
    }

    if (risks.blockers.length > 0) {
      recommendations.push('Address blockers urgently to maintain velocity');
    }

    const confidence = Math.max(0.3, 1 - risks.rolloverRisk);

    // Estimate completion based on velocity
    const daysRemaining = Math.ceil(14 * (1 + risks.rolloverRisk));
    const estimatedCompletion = new Date(Date.now() + daysRemaining * 24 * 3600 * 1000)
      .toISOString()
      .split('T')[0];

    return {
      estimatedCompletion,
      confidence,
      recommendations,
    };
  }

  async getSprintMetrics(userId: string): Promise<any> {
    try {
      const events = await this.getSprintEvents(userId, 14);

      const prCount = events.filter((e) => e.eventType === 'pr').length;
      const incidentCount = events.filter((e) => e.eventType === 'incident').length;
      const deploymentCount = events.filter((e) => e.eventType === 'deployment').length;

      return {
        totalEvents: events.length,
        prCount,
        incidentCount,
        deploymentCount,
        eventsPerDay: events.length / 14,
      };
    } catch (error) {
      logger.error('Failed to get sprint metrics', { error });
      return {
        totalEvents: 0,
        prCount: 0,
        incidentCount: 0,
        deploymentCount: 0,
        eventsPerDay: 0,
      };
    }
  }
}

export const sprintOutlookAgent = new SprintOutlookAgent();

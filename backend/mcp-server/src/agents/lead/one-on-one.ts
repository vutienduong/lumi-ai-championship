import { smartSQL } from '../../sql/client';
import { smartMemory } from '../../memory/client';
import { logger } from '../../utils/logger';
import { WorkEvent } from '../../types';

interface TeamMember {
  id: string;
  name: string;
  role: string;
}

interface OneOnOnePrep {
  teamMember: TeamMember;
  recentContributions: string[];
  themes: {
    ownership: string;
    speed: string;
    quality: string;
  };
  suggestedQuestions: string[];
  concerns: string[];
}

export class OneOnOneAgent {
  async prepareOneOnOne(
    userId: string,
    teamMemberId: string
  ): Promise<OneOnOnePrep> {
    try {
      logger.info('Preparing 1:1', { userId, teamMemberId });

      // 1. Get team member info
      const teamMember = await this.getTeamMember(teamMemberId);

      // 2. Get recent work events for team member
      const recentEvents = await this.getTeamMemberEvents(teamMemberId, 14); // last 14 days

      // 3. Analyze contributions
      const contributions = this.analyzeContributions(recentEvents);

      // 4. Identify themes
      const themes = this.identifyThemes(recentEvents);

      // 5. Generate coaching questions
      const questions = this.generateCoachingQuestions(themes, contributions);

      // 6. Identify concerns
      const concerns = this.identifyConcerns(recentEvents, themes);

      const prep: OneOnOnePrep = {
        teamMember,
        recentContributions: contributions,
        themes,
        suggestedQuestions: questions,
        concerns,
      };

      logger.info('1:1 prep completed', { userId, teamMemberId });

      return prep;
    } catch (error) {
      logger.error('1:1 prep failed', { error, userId, teamMemberId });
      throw error;
    }
  }

  private async getTeamMember(teamMemberId: string): Promise<TeamMember> {
    try {
      const member = await smartSQL.findById<any>('users', teamMemberId);
      return {
        id: member?.id || teamMemberId,
        name: member?.name || 'Team Member',
        role: member?.role || 'Engineer',
      };
    } catch (error) {
      logger.error('Failed to get team member', { error, teamMemberId });
      return {
        id: teamMemberId,
        name: 'Team Member',
        role: 'Engineer',
      };
    }
  }

  private async getTeamMemberEvents(
    teamMemberId: string,
    days: number
  ): Promise<WorkEvent[]> {
    try {
      const since = new Date(Date.now() - days * 24 * 3600 * 1000);
      return await smartSQL.query<WorkEvent>(
        `SELECT * FROM lumi_core.work_events
         WHERE user_id = $1 AND created_at >= $2
         ORDER BY created_at DESC`,
        [teamMemberId, since]
      );
    } catch (error) {
      logger.error('Failed to get team member events', { error });
      return [];
    }
  }

  private analyzeContributions(events: WorkEvent[]): string[] {
    const contributions: string[] = [];

    const prEvents = events.filter((e) => e.eventType === 'pr');
    if (prEvents.length > 0) {
      contributions.push(`Worked on ${prEvents.length} pull request(s)`);
    }

    const deployments = events.filter((e) => e.eventType === 'deployment');
    if (deployments.length > 0) {
      contributions.push(`Participated in ${deployments.length} deployment(s)`);
    }

    const incidents = events.filter((e) => e.eventType === 'incident');
    if (incidents.length > 0) {
      contributions.push(`Helped resolve ${incidents.length} incident(s)`);
    }

    return contributions;
  }

  private identifyThemes(events: WorkEvent[]): {
    ownership: string;
    speed: string;
    quality: string;
  } {
    // Simple heuristics for themes
    const prCount = events.filter((e) => e.eventType === 'pr').length;
    const incidentCount = events.filter((e) => e.eventType === 'incident').length;

    return {
      ownership: prCount > 5 ? 'High ownership - actively contributing' : 'Moderate ownership',
      speed: prCount > 10 ? 'Fast pace - high velocity' : 'Steady pace',
      quality: incidentCount < 2 ? 'Good quality - few incidents' : 'Some quality concerns',
    };
  }

  private generateCoachingQuestions(
    themes: any,
    contributions: string[]
  ): string[] {
    const questions: string[] = [];

    questions.push('How are you feeling about your current workload?');
    questions.push('What has been your biggest win in the past two weeks?');
    questions.push('Are there any blockers I can help remove?');

    if (themes.ownership.includes('High')) {
      questions.push('What areas would you like to take more ownership of?');
    }

    if (themes.speed.includes('Fast')) {
      questions.push('Is the current pace sustainable for you?');
    }

    questions.push('What support do you need from me to be more effective?');

    return questions;
  }

  private identifyConcerns(events: WorkEvent[], themes: any): string[] {
    const concerns: string[] = [];

    const incidentCount = events.filter((e) => e.eventType === 'incident').length;
    if (incidentCount > 3) {
      concerns.push('High incident involvement - may indicate quality or complexity issues');
    }

    const prCount = events.filter((e) => e.eventType === 'pr').length;
    if (prCount === 0) {
      concerns.push('No PR activity in past 2 weeks - check for blockers');
    }

    return concerns;
  }

  async getTeamMembers(userId: string): Promise<TeamMember[]> {
    try {
      // TODO: Implement actual team member query from memory or SQL
      logger.warn('Using mock team members list');

      return [
        { id: '1', name: 'Alice Johnson', role: 'Senior Engineer' },
        { id: '2', name: 'Bob Smith', role: 'Engineer' },
        { id: '3', name: 'Carol Williams', role: 'Junior Engineer' },
      ];
    } catch (error) {
      logger.error('Failed to get team members', { error });
      return [];
    }
  }
}

export const oneOnOneAgent = new OneOnOneAgent();

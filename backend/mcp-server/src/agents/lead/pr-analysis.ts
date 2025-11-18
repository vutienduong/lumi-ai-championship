import { smartMemory } from '../../memory/client';
import { smartBuckets } from '../../buckets/client';
import { smartInference } from '../../inference/client';
import { cerebrasClient } from '../../inference/cerebras';
import { logger } from '../../utils/logger';
import { PRAnalysis } from '../../types';

export class PRAnalysisAgent {
  async analyzePR(userId: string, prText: string): Promise<PRAnalysis> {
    try {
      logger.info('Starting PR analysis', { userId });

      // 1. Save PR to bucket for future reference
      const bucketKey = await smartBuckets.savePRFile(userId, prText);
      logger.debug('PR saved to bucket', { bucketKey });

      // 2. Get user's code review preferences from memory
      const leadMemory = await smartMemory.getLeadMemory(userId);
      const codeReviewStyle = leadMemory?.code_review_style || 'thorough';

      // 3. Use Cerebras for ultra-fast structural analysis
      const riskAnalysis = await cerebrasClient.analyzePRRisk(prText);
      logger.debug('Cerebras risk analysis completed', { riskAnalysis });

      // 4. Use SmartInference for detailed suggestions
      const detailedAnalysis = await smartInference.runPRAnalysis(userId, prText);

      // 5. Combine results
      const analysis: PRAnalysis = {
        summary: detailedAnalysis.summary || this.generateSummary(prText),
        riskScore: riskAnalysis.riskScore,
        suggestions: [
          ...(riskAnalysis.issues || []),
          ...(detailedAnalysis.suggestions || []),
        ],
        metadata: {
          codeReviewStyle,
          analyzedAt: new Date().toISOString(),
          bucketKey,
          cerebrasLatency: riskAnalysis.confidence,
        },
      };

      logger.info('PR analysis completed', {
        userId,
        riskScore: analysis.riskScore,
      });

      return analysis;
    } catch (error) {
      logger.error('PR analysis failed', { error, userId });
      throw error;
    }
  }

  private generateSummary(prText: string): string {
    const lines = prText.split('\n');
    const addedLines = lines.filter((l) => l.startsWith('+')).length;
    const removedLines = lines.filter((l) => l.startsWith('-')).length;

    return `This PR modifies ${lines.length} lines (${addedLines} additions, ${removedLines} deletions).`;
  }

  async getPRHistory(userId: string, limit: number = 10): Promise<any[]> {
    try {
      const bucketFiles = await smartBuckets.listObjects(
        'lumi-pr-bucket',
        `user-${userId}/`
      );

      return bucketFiles.slice(0, limit).map((key) => ({
        key,
        timestamp: this.extractTimestampFromKey(key),
      }));
    } catch (error) {
      logger.error('Failed to get PR history', { error, userId });
      return [];
    }
  }

  private extractTimestampFromKey(key: string): string {
    const match = key.match(/pr-(\d+)\.txt$/);
    if (match) {
      return new Date(parseInt(match[1])).toISOString();
    }
    return new Date().toISOString();
  }
}

export const prAnalysisAgent = new PRAnalysisAgent();

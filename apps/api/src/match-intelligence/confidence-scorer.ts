import { Injectable } from '@nestjs/common';
import { MatchContext } from './types';

export type ConfidenceLevel = 'Basic' | 'Medium' | 'High';

@Injectable()
export class ConfidenceScorer {
  /**
   * Deliberately mechanical, not vibes-based — the app UI shows this label
   * directly (see MatchInsightScreen's "{confidence} confidence" chip), so
   * it needs to mean the same thing every time, not depend on how the
   * model happened to phrase things this run.
   */
  score(context: MatchContext): ConfidenceLevel {
    const { hasStatistics, hasEvents, hasPlayerRatings } =
      context.dataAvailability;

    if (hasStatistics && hasEvents && hasPlayerRatings) return 'High';
    if (hasStatistics || hasEvents) return 'Medium';
    return 'Basic';
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { AiMatchInsight, MatchContext } from './types';

// Concepts that only make sense if we actually have stats — a cheap but
// real backstop against the model reaching for plausible-sounding tactical
// language when stats is null. Not exhaustive, and not a substitute for
// rule 1-3 in the system prompt — this is the safety net for when the
// prompt alone doesn't hold, which happens with LLMs regardless of how
// carefully the prompt is written.
const STAT_DEPENDENT_TERMS = [
  'possession',
  'xg',
  'expected goals',
  'shots on target',
  'pass accuracy',
  'shot count',
];

export interface ValidationResult {
  insight: AiMatchInsight;
  wasModified: boolean;
  reasons: string[];
}

@Injectable()
export class GroundingValidator {
  private readonly logger = new Logger(GroundingValidator.name);

  validate(raw: AiMatchInsight, context: MatchContext): ValidationResult {
    const reasons: string[] = [];
    const insight: AiMatchInsight = { ...raw };

    // Rule 4: bestPlayerName must appear in events
    if (insight.bestPlayerName) {
      const knownPlayers = new Set(
        context.events.map((e) => e.player).filter(Boolean),
      );
      if (!knownPlayers.has(insight.bestPlayerName)) {
        reasons.push(
          `bestPlayerName "${insight.bestPlayerName}" not found in event data — dropped`,
        );
        insight.bestPlayerName = null;
        insight.bestPlayerReason = null;
      }
    }

    // Rule 5: keyMoment should only exist if there are events to ground it in
    if (insight.keyMoment && context.events.length === 0) {
      reasons.push('keyMoment present with zero events available — dropped');
      insight.keyMoment = null;
    }

    // Rule 2: stat-dependent language should only appear if stats exist
    if (!context.stats) {
      const combinedText = [
        insight.simpleSummary,
        ...insight.whyItHappened,
        insight.keyMoment ?? '',
      ]
        .join(' ')
        .toLowerCase();
      const violatedTerms = STAT_DEPENDENT_TERMS.filter((term) =>
        combinedText.includes(term),
      );
      if (violatedTerms.length > 0) {
        reasons.push(
          `Output referenced stat-dependent terms (${violatedTerms.join(', ')}) with no stats in context — flagged for regeneration`,
        );
      }
    }

    if (reasons.length > 0) {
      this.logger.warn(
        `Grounding validation modified output: ${reasons.join('; ')}`,
      );
    }

    return { insight, wasModified: reasons.length > 0, reasons };
  }
}

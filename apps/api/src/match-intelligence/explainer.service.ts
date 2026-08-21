import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { MatchContext, AiMatchInsight } from './types';
import { MATCH_EXPLAINER_SYSTEM_PROMPT, buildUserMessage } from './prompts';
import { GroundingValidator } from './grounding-validator';
import { ConfidenceScorer, ConfidenceLevel } from './confidence-scorer';

const RESPONSE_SCHEMA = {
  name: 'match_insight',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      simpleSummary: { type: 'string' },
      whyItHappened: { type: 'array', items: { type: 'string' } },
      keyMoment: { type: ['string', 'null'] },
      bestPlayerName: { type: ['string', 'null'] },
      bestPlayerReason: { type: ['string', 'null'] },
      usedOnlyProvidedData: { type: 'boolean' },
    },
    required: [
      'simpleSummary',
      'whyItHappened',
      'keyMoment',
      'bestPlayerName',
      'bestPlayerReason',
      'usedOnlyProvidedData',
    ],
    additionalProperties: false,
  },
} as const;

export interface ExplainerResult {
  insight: AiMatchInsight;
  confidence: ConfidenceLevel;
  wasModifiedByValidator: boolean;
  validatorReasons: string[];
  model: string;
}

@Injectable()
export class ExplainerService {
  private readonly logger = new Logger(ExplainerService.name);
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(
    private config: ConfigService,
    private validator: GroundingValidator,
    private confidenceScorer: ConfidenceScorer,
  ) {
    const apiKey = this.config.get<string>('OPENAI_API_KEY', '');
    if (!apiKey) {
      this.logger.warn(
        'OPENAI_API_KEY is not set — generateInsight() will throw until you add it to .env.',
      );
    }
    this.client = new OpenAI({ apiKey });
    this.model = this.config.get<string>('OPENAI_MODEL', 'gpt-4o-mini');
  }

  async generateInsight(context: MatchContext): Promise<ExplainerResult> {
    const completion = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: MATCH_EXPLAINER_SYSTEM_PROMPT },
        {
          role: 'user',
          content: buildUserMessage(JSON.stringify(context, null, 2)),
        },
      ],
      response_format: { type: 'json_schema', json_schema: RESPONSE_SCHEMA },
      temperature: 0.4, // low but not zero — this is explanatory writing, not a lookup, some phrasing variation is fine; factual grounding is enforced structurally, not by killing all temperature
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) {
      throw new Error(
        'OpenAI returned no content for match insight generation',
      );
    }

    const parsed: AiMatchInsight = JSON.parse(raw);
    const { insight, wasModified, reasons } = this.validator.validate(
      parsed,
      context,
    );
    const confidence = this.confidenceScorer.score(context);

    return {
      insight,
      confidence,
      wasModifiedByValidator: wasModified,
      validatorReasons: reasons,
      model: this.model,
    };
  }
}

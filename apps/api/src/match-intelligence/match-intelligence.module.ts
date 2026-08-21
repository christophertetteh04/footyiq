import { Module } from '@nestjs/common';
import { MatchContextBuilder } from './match-context.builder';
import { ConfidenceScorer } from './confidence-scorer';
import { GroundingValidator } from './grounding-validator';
import { ExplainerService } from './explainer.service';

@Module({
  providers: [
    MatchContextBuilder,
    ConfidenceScorer,
    GroundingValidator,
    ExplainerService,
  ],
  exports: [MatchContextBuilder, ExplainerService],
})
export class MatchIntelligenceModule {}

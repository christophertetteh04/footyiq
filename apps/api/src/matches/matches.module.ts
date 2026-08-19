import { Module } from "@nestjs/common";
import { MatchesController } from "./matches.controller";
import { MatchesService } from "./matches.service";
import { MatchIntelligenceModule } from "../match-intelligence/match-intelligence.module";

@Module({
  imports: [MatchIntelligenceModule],
  controllers: [MatchesController],
  providers: [MatchesService],
})
export class MatchesModule {}

import { Injectable, BadRequestException, NotFoundException, ConflictException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { MatchContextBuilder } from "../match-intelligence/match-context.builder";
import { ExplainerService } from "../match-intelligence/explainer.service";

@Injectable()
export class MatchesService {
  constructor(
    private prisma: PrismaService,
    private contextBuilder: MatchContextBuilder,
    private explainer: ExplainerService,
  ) {}

  findMany() {
    return this.prisma.match.findMany({
      include: { homeTeam: true, awayTeam: true, insight: true },
      orderBy: { kickoff: "desc" },
      take: 50,
    });
  }

  async findOne(id: string) {
    const match = await this.prisma.match.findUnique({
      where: { id },
      include: { homeTeam: true, awayTeam: true, stats: true, events: true, insight: true },
    });
    if (!match) throw new NotFoundException(`Match ${id} not found`);
    return match;
  }

  async getInsight(matchId: string) {
    const insight = await this.prisma.matchInsight.findUnique({ where: { matchId } });
    if (!insight) throw new NotFoundException(`No insight generated yet for match ${matchId}`);
    return insight;
  }

  /**
   * This is the server-side enforcement of the "explain, don't predict"
   * rule — the mobile app's UI already hides the Explain button for
   * unstarted fixtures, but that's a UX nicety, not a guarantee. A
   * request forged directly against this endpoint for a SCHEDULED match
   * must still be rejected here, or the rule only exists in the app, not
   * in the product.
   */
  async generateInsight(matchId: string) {
    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: { homeTeam: true, awayTeam: true, stats: true, events: true },
    });
    if (!match) throw new NotFoundException(`Match ${matchId} not found`);
    if (match.status !== "FINISHED") {
      throw new BadRequestException(
        "FootyIQ only explains finished matches — this fixture hasn't been played yet.",
      );
    }

    const existing = await this.prisma.matchInsight.findUnique({ where: { matchId } });
    if (existing) {
      throw new ConflictException("Insight already exists for this match — delete it first to regenerate.");
    }

    const context = this.contextBuilder.build(match as any);
    const result = await this.explainer.generateInsight(context);

    return this.prisma.matchInsight.create({
      data: {
        matchId,
        simpleSummary: result.insight.simpleSummary,
        whyItHappened: result.insight.whyItHappened,
        keyMoment: result.insight.keyMoment,
        bestPlayerReason: result.insight.bestPlayerReason,
        confidence: result.confidence,
        dataCompleteness: context.dataAvailability as any,
        generatedByModel: result.model,
      },
    });
  }
}

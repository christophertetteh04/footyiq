import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ComparisonsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Deliberately not AI-generated for MVP: goals/assists/chances-created
   * comparisons don't need a language model, they need arithmetic. Saving
   * the AI call for the verdict sentence only (once that's wired up) is
   * both cheaper and lower-risk than asking a model to also "explain"
   * numbers it isn't adding any value by re-stating.
   */
  async compare(playerAId: string, playerBId: string, season: string) {
    const [a, b] = await Promise.all([
      this.prisma.playerSeasonStat.findUnique({ where: { playerId_season: { playerId: playerAId, season } } }),
      this.prisma.playerSeasonStat.findUnique({ where: { playerId_season: { playerId: playerBId, season } } }),
    ]);
    if (!a || !b) {
      throw new NotFoundException(`Season stats not found for one or both players in ${season}`);
    }
    return {
      season,
      playerA: a,
      playerB: b,
      // Final verdict text generation is a v2 addition — see README.
      // Keeping this endpoint purely data-driven for now avoids shipping
      // an AI comparison verdict before the Explainer's grounding pattern
      // has been proven out in production.
    };
  }
}

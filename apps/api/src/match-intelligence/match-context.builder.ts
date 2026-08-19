import { Injectable } from "@nestjs/common";
import { Match, MatchStatistic, MatchEvent, Team } from "@prisma/client";
import { MatchContext, MatchContextEvent } from "./types";

type MatchWithRelations = Match & {
  homeTeam: Team;
  awayTeam: Team;
  stats: MatchStatistic[];
  events: MatchEvent[];
};

const EVENT_TYPE_MAP: Record<string, MatchContextEvent["type"] | null> = {
  goal: "goal",
  own_goal: "own_goal",
  substitution: "substitution",
  yellow_card: "yellow_card",
  red_card: "red_card",
};

@Injectable()
export class MatchContextBuilder {
  /**
   * This function is the entire grounding boundary. Nothing downstream of
   * this — not the prompt, not the model, not the frontend — ever sees the
   * raw provider payload. If a stat or event isn't represented here, the
   * AI has no way to reference it, which is the point: we'd rather the
   * explainer say less than invent detail from a field it was never given.
   */
  build(match: MatchWithRelations): MatchContext {
    const homeStats = match.stats.find((s) => s.teamId === match.homeTeamId);
    const awayStats = match.stats.find((s) => s.teamId === match.awayTeamId);
    const hasStatistics = Boolean(homeStats || awayStats);

    const events: MatchContextEvent[] = match.events
      .map((e) => {
        const type = EVENT_TYPE_MAP[e.type];
        if (!type) return null; // unrecognized event types are dropped, not guessed at
        return {
          minute: e.minute,
          team: (e.teamId === match.homeTeamId ? "home" : "away") as "home" | "away",
          type,
          player: e.playerName ?? null,
        };
      })
      .filter((e): e is MatchContextEvent => e !== null);

    return {
      competition: match.competition,
      isCompetitive: match.isCompetitive,
      homeTeam: match.homeTeam.name,
      awayTeam: match.awayTeam.name,
      homeScore: match.homeScore ?? 0,
      awayScore: match.awayScore ?? 0,
      stats: hasStatistics
        ? {
            home: {
              possession: homeStats?.possession ?? null,
              shotsTotal: homeStats?.shotsTotal ?? null,
              shotsOnGoal: homeStats?.shotsOnGoal ?? null,
              xg: homeStats?.xg ?? null,
              passAccuracy: homeStats?.passAccuracy ?? null,
            },
            away: {
              possession: awayStats?.possession ?? null,
              shotsTotal: awayStats?.shotsTotal ?? null,
              shotsOnGoal: awayStats?.shotsOnGoal ?? null,
              xg: awayStats?.xg ?? null,
              passAccuracy: awayStats?.passAccuracy ?? null,
            },
          }
        : null,
      events,
      dataAvailability: {
        hasStatistics,
        hasEvents: events.length > 0,
        hasPlayerRatings: false, // set true once /fixtures/players ratings are wired into MatchStatistic
      },
    };
  }
}

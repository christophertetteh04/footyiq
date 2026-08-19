// Our own clean shapes — this is what actually gets sent to the AI, never
// the raw provider response. Keeping this separate from api-football.types.ts
// is what makes the grounding rule enforceable: MatchContext only has room
// for facts we're confident about, so there's no field for the model to
// misuse even if it wanted to invent something like "pressing intensity."

export interface MatchContext {
  competition: string;
  isCompetitive: boolean;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  stats: {
    home: TeamStats;
    away: TeamStats;
  } | null; // null, not zeros, when the provider didn't return stats for this fixture
  events: MatchContextEvent[]; // empty array is fine — it means "no notable events reported," not "nothing happened"
  dataAvailability: {
    hasStatistics: boolean;
    hasEvents: boolean;
    hasPlayerRatings: boolean;
  };
}

export interface TeamStats {
  possession: number | null;
  shotsTotal: number | null;
  shotsOnGoal: number | null;
  xg: number | null;
  passAccuracy: number | null;
}

export interface MatchContextEvent {
  minute: number;
  team: "home" | "away";
  type: "goal" | "own_goal" | "substitution" | "yellow_card" | "red_card";
  player: string | null;
}

// The AI is only ever allowed to return this shape (OpenAI structured
// outputs enforce it), and every string field is expected to be
// justifiable by something in the MatchContext it was given.
export interface AiMatchInsight {
  simpleSummary: string;
  whyItHappened: string[];
  keyMoment: string | null;
  bestPlayerName: string | null;
  bestPlayerReason: string | null;
  usedOnlyProvidedData: boolean; // the model self-reports this; see ExplainerService for why we don't just trust it blindly
}

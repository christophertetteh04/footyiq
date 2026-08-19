// Shapes as returned by the real footyiq-api — separate from the local
// sample-data types in ../types/index.ts, since the backend's Match model
// (Prisma) isn't identical to the UI's MatchInsight shape. Screens map
// between the two rather than assuming they're interchangeable.

export interface ApiTeam {
  id: string;
  name: string;
  shortName: string | null;
  logoUrl: string | null;
}

export interface ApiMatchInsight {
  id: string;
  simpleSummary: string;
  whyItHappened: string[];
  keyMoment: string | null;
  bestPlayerReason: string | null;
  confidence: "Basic" | "Medium" | "High";
  generatedAt: string;
}

export interface ApiMatch {
  id: string;
  competition: string;
  isCompetitive: boolean;
  status: "SCHEDULED" | "LIVE" | "FINISHED";
  kickoff: string;
  homeTeam: ApiTeam;
  awayTeam: ApiTeam;
  homeScore: number | null;
  awayScore: number | null;
  insight?: ApiMatchInsight | null;
}

export interface AuthResponse {
  accessToken: string;
  user: { id: string; email: string; displayName: string | null };
}

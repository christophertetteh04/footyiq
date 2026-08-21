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

export type HomeHeroType =
  | "ai_match_insight"
  | "live_match"
  | "match_preview"
  | "player_report"
  | "trending_debate";

export interface HomeHeroCard {
  type: HomeHeroType;
  matchId?: string;
  title: string;
  description: string;
  ctaLabel: string;
}

export interface HomeMatchCard {
  id: string;
  matchId?: string;
  competition: string;
  teamA: string;
  teamB: string;
  kickoffOrScore: string;
  status: string;
  insightTag: string;
  ctaLabel: string;
}

export interface HomeAiInsight {
  id: string;
  matchId?: string;
  label: string;
  title: string;
  explanation: string;
  tags: string[];
  ctaLabel: string;
}

export interface HomeComparison {
  id: string;
  playerA: { name: string; initials: string };
  playerB: { name: string; initials: string };
  topic: string;
  verdictPreview: string;
  ctaLabel: string;
}

export interface HomeDebate {
  id: string;
  question: string;
  preview: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
}

export interface HomeFact {
  id: string;
  category: string;
  title: string;
  explanation: string;
  ctaLabel: string;
}

export interface HomeAfricanWatchItem {
  id: string;
  playerName: string;
  club: string;
  country: string;
  summary: string;
  formTag: string;
  ctaLabel: string;
}

export interface HomeRecommendation {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
}

export interface HomeFeed {
  greeting: string;
  subtitle: string;
  heroCard: HomeHeroCard;
  todayMatches: HomeMatchCard[];
  aiInsights: HomeAiInsight[];
  trendingComparisons: HomeComparison[];
  debateOfTheDay: HomeDebate;
  dailyFacts: HomeFact[];
  africanWatch: HomeAfricanWatchItem[];
  savedRecommendations: HomeRecommendation[];
}

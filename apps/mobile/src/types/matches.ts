export type MatchStatus =
  "UPCOMING" | "LIVE" | "HT" | "FT" | "POSTPONED" | "CANCELLED";

export type MatchTab =
  "live" | "today" | "tomorrow" | "finished" | "favourites";

export type MatchFilter =
  | "all"
  | "epl"
  | "champions_league"
  | "ghana"
  | "afcon"
  | "caf"
  | "europe"
  | "africa"
  | "favourites";

export interface TeamSummary {
  id: string;
  name: string;
  shortName?: string;
  logoUrl?: string;
}

export interface CompetitionSummary {
  id: string;
  name: string;
  country?: string;
  logoUrl?: string;
}

export interface MatchStatsPreview {
  xgHome?: number;
  xgAway?: number;
  shotsHome?: number;
  shotsAway?: number;
  possessionHome?: number;
  possessionAway?: number;
}

export interface MatchCardData {
  id: string;
  competition: CompetitionSummary;
  homeTeam: TeamSummary;
  awayTeam: TeamSummary;
  status: MatchStatus;
  minute?: number | null;
  kickoffTime: string;
  score?: {
    home: number | null;
    away: number | null;
  };
  statsPreview?: MatchStatsPreview;
  aiTag?: string;
  primaryCta: string;
  secondaryCta?: string;
  bestPlayer?: {
    id: string;
    name: string;
  };
  keyTurningPoint?: string;
  latestEvent?: string;
  keyPlayerToWatch?: string;
  tacticalQuestion?: string;
  hasInsight: boolean;
  isFavouriteRelevant: boolean;
  isAfricanWatchRelevant: boolean;
  notificationEnabled: boolean;
}

export interface MatchGroup {
  title: string;
  description?: string;
  items: MatchCardData[];
}

export interface MatchesResponse {
  lastUpdated: string;
  activeTab: MatchTab;
  activeFilter: MatchFilter;
  groups: MatchGroup[];
  fallbackContent?: {
    dailyFact?: {
      title: string;
      description: string;
    };
    trendingComparison?: {
      title: string;
      description: string;
    };
    debateOfTheDay?: {
      question: string;
    };
    africanWatch?: {
      title: string;
      description: string;
    };
  };
}

export function getMatchCtas(status: MatchStatus) {
  switch (status) {
    case "UPCOMING":
      return { primary: "View Preview", secondary: "5 Match Facts" };
    case "LIVE":
      return { primary: "Follow Live Insight", secondary: "View Stats" };
    case "HT":
      return { primary: "Read HT Breakdown", secondary: "View Lineups" };
    case "FT":
      return { primary: "Explain Match", secondary: "Share Result" };
    case "POSTPONED":
    case "CANCELLED":
      return { primary: "Notify Me When Rescheduled", secondary: undefined };
    default:
      return { primary: "View Match", secondary: undefined };
  }
}

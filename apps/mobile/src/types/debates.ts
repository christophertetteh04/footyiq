export type DebateCategory =
  | "trending"
  | "players"
  | "teams"
  | "managers"
  | "tactics"
  | "african_football"
  | "ghana_football"
  | "goat_debates"
  | "transfer_debates"
  | "fantasy_football";

export type DebateType =
  | "player_debate"
  | "team_debate"
  | "match_explanation"
  | "tactical_debate"
  | "african_football"
  | "ghana_football"
  | "goat_debate"
  | "transfer_debate"
  | "fantasy_debate";

export type ConfidenceLevel = "low" | "medium" | "medium_high" | "high";

export interface DebateCard {
  id: string;
  question: string;
  category: DebateCategory;
  preview?: string;
  tags?: string[];
  isTrending?: boolean;
  isAfricanRelevant?: boolean;
  createdAt?: string;
}

export interface RelatedAction {
  label: string;
  target:
    | "comparison"
    | "match"
    | "facts"
    | "african_watch"
    | "share_card"
    | "creator_mode";
  payload?: Record<string, unknown>;
}

export interface DebateDataUsed {
  period: string;
  lastUpdated: string;
  confidence: ConfidenceLevel;
  missingDataNote?: string;
}

export interface DebateAnswer {
  id: string;
  question: string;
  category: DebateType;
  verdictFirst: string;
  quickSummary: string;
  statsCase: string;
  eyeTestCase: string;
  contextCase: string;
  counterargument: string;
  finalVerdict: string;
  shareSummary: string;
  relatedActions: RelatedAction[];
  followUpSuggestions: string[];
  dataUsed: DebateDataUsed;
}

export interface GenerateDebateRequest {
  question: string;
  context?: {
    scope?: string;
    preferredTone?: "balanced" | "simple" | "advanced";
    includeAfricanPerspective?: boolean;
    userFavouriteTeams?: string[];
    userFavouritePlayers?: string[];
  };
}

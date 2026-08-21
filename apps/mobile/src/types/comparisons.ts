export type ComparisonType =
  | "player_vs_player"
  | "team_vs_team"
  | "manager_vs_manager"
  | "season_vs_season"
  | "current_form_vs_prime"
  | "african_watch";

export type ComparisonScope =
  | "current_season"
  | "last_5_matches"
  | "career"
  | "prime_years"
  | "same_role"
  | "attacking_impact"
  | "creativity"
  | "defensive_work"
  | "big_game_impact"
  | "international_performance"
  | "fantasy_value"
  | "custom";

export type ConfidenceLevel = "low" | "medium" | "medium_high" | "high";

export interface PlayerSearchResult {
  id: string;
  name: string;
  club?: string;
  country?: string;
  position?: string;
  age?: number;
  imageUrl?: string;
  styleTag?: string;
  formTag?: string;
  initials?: string;
}

export interface CategoryWinner {
  category: string;
  winner: string | "Tie";
  confidence?: ConfidenceLevel;
}

export interface ComparisonStat {
  metric: string;
  playerAValue: number | string;
  playerBValue: number | string;
  unit?: string;
  winner?: "playerA" | "playerB" | "tie";
}

export interface StyleDnaMetric {
  label: string;
  score: number;
}

export interface PlayerComparisonResult {
  id: string;
  title: string;
  context: string;
  scope: ComparisonScope;
  players: {
    playerA: PlayerSearchResult;
    playerB: PlayerSearchResult;
  };
  quickVerdict: string;
  categoryWinners: CategoryWinner[];
  stats: ComparisonStat[];
  styleDna: {
    playerA: StyleDnaMetric[];
    playerB: StyleDnaMetric[];
  };
  strengths: {
    playerA: string[];
    playerB: string[];
  };
  weaknesses: {
    playerA: string[];
    playerB: string[];
  };
  bestUseCase: {
    playerA: string;
    playerB: string;
  };
  contextExplanation: string;
  finalVerdict: string;
  shareSummary: string;
  dataUsed: {
    period: string;
    lastUpdated: string;
    confidence: ConfidenceLevel;
    missingDataNote?: string;
  };
}

export interface TrendingComparison {
  id: string;
  playerA: PlayerSearchResult;
  playerB: PlayerSearchResult;
  context: string;
  preview: string;
  ctaLabel: string;
}

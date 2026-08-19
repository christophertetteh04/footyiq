// These shapes intentionally mirror the backend's planned structured-output
// schema (see match_insights / player_comparisons in the architecture doc),
// so swapping sample data for real API responses later is a data-source
// change, not a UI rewrite.

export type MatchInsight = {
  id: string;
  competition: string;
  isCompetitive: boolean;
  confidence: "Basic" | "Medium" | "High";
  home: string;
  away: string;
  score: string;
  date: string;
  simpleSummary: string;
  whyItHappened: string[];
  keyMoment: string;
  bestPlayer: { name: string; note: string };
  resultMeaning?: string;
};

export type ComparisonStatRow = {
  label: string;
  a: number;
  b: number;
};

export type PlayerComparison = {
  playerA: { name: string; initials: string };
  playerB: { name: string; initials: string };
  context: string;
  stats: ComparisonStatRow[];
  finalVerdict: string;
};

export type DebateAnswer = {
  question: string;
  verdictFirst: string;
  statsCase: string;
  counterargument: string;
};

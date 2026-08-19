// Raw shapes as returned by API-Football (https://www.api-football.com/).
// Deliberately kept separate from our own domain types (see
// match-intelligence/types.ts) — if we ever add Sportmonks as a second
// provider, this is the only file that needs a sibling, not a rewrite.

export interface ApiFootballFixture {
  fixture: {
    id: number;
    date: string;
    status: { short: string }; // "NS" | "1H" | "HT" | "2H" | "FT" | ...
  };
  league: { id: number; name: string; country: string };
  teams: {
    home: { id: number; name: string; logo: string };
    away: { id: number; name: string; logo: string };
  };
  goals: { home: number | null; away: number | null };
}

export interface ApiFootballStatistic {
  team: { id: number; name: string };
  statistics: { type: string; value: number | string | null }[];
}

export interface ApiFootballEvent {
  time: { elapsed: number; extra: number | null };
  team: { id: number };
  player: { id: number | null; name: string | null };
  assist: { id: number | null; name: string | null };
  type: string; // "Goal" | "Card" | "subst" | ...
  detail: string;
}

// What we actually got back for a fixture, with an explicit flag for
// each piece of data — this is what feeds the confidence scorer. Never
// let a missing field silently become "0" or "unknown"; the caller needs
// to know the difference between "value is zero" and "provider didn't
// return this for this league."
export interface FixtureDataAvailability {
  hasLineups: boolean;
  hasStatistics: boolean;
  hasEvents: boolean;
  hasPlayerRatings: boolean;
}

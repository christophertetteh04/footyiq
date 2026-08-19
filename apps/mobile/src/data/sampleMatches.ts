import { MatchInsight } from "../types";

// NOTE: This is placeholder sample data for the scaffold, standing in for
// what /matches/:id/insight will return once the Football Data + Match
// Intelligence backend modules are wired up. Both matches here are real,
// verified results (checked against multiple sources during planning) —
// kept as sample data on purpose so the "why did they win" copy has
// something real to demonstrate against, not invented filler.

export const sampleMatches: Record<string, MatchInsight> = {
  arsenal: {
    id: "arsenal",
    competition: "Pre-season friendly",
    isCompetitive: false,
    confidence: "Basic",
    home: "Girona",
    away: "Arsenal",
    score: "1-4",
    date: "1 Aug 2026",
    simpleSummary:
      "Arsenal cruised past Girona in their pre-season opener, scoring twice in the first 16 minutes and twice more in a three-minute second-half burst that snuffed out any Girona comeback hope.",
    whyItHappened: [
      "Fast start: a turn-and-through-ball from 16-year-old Max Dowman sent Kai Havertz through for the opener inside 16 minutes",
      "Doubled the lead before half-time through a deflected finish from debutant Christos Tzolis",
      "Answered Girona's equaliser attempt immediately — restored the two-goal cushion within 3 minutes",
      "Alert defending led directly to a goal: Ben White won the ball high up the pitch for the fourth",
    ],
    keyMoment:
      "Arnau Martinez's header pulled Girona back to 2-1 early in the second half — Arsenal shut down any comeback hope within three minutes.",
    bestPlayer: {
      name: "Max Dowman",
      note: "Goal and assist at 16 years old — involved in the buildup to the opener and scored the third himself.",
    },
  },
  medeama: {
    id: "medeama",
    competition: "Ghana Premier League — Title decider",
    isCompetitive: true,
    confidence: "High",
    home: "Medeama SC",
    away: "Heart of Lions",
    score: "5-2",
    date: "17 May 2026",
    simpleSummary:
      "Medeama sealed the 2025/26 Ghana Premier League title with a match to spare, beating Heart of Lions 5-2 at home, with braces from both Kelvin Obeng and Derrick Fordjour.",
    whyItHappened: [
      "Fast, clinical start: Obeng opened the scoring in the 18th minute and doubled the lead before half-time",
      "Never let Heart of Lions build momentum — every time the visitors pulled one back, Medeama answered",
      "Goals came from three different players, showing squad depth rather than one-man reliance",
    ],
    keyMoment:
      "Obeng's second goal, scored just before half-time, effectively ended any Heart of Lions comeback hope early.",
    bestPlayer: {
      name: "Kelvin Obeng",
      note: "A first-half brace that set the platform for the title-clinching win.",
    },
    resultMeaning:
      "This wasn't just three points — it secured Medeama's second league title in three seasons, sealed after rivals Bibiani Gold Stars slipped up earlier the same day.",
  },
};

export const upcomingFixture = {
  home: "Arsenal",
  away: "Manchester City",
  kickoff: "Kickoff 22 Aug, 7:30 PM",
  note: "Insight becomes available after full-time — FootyIQ explains results, it doesn't predict them.",
};

import { PlayerComparison } from "../types";

// Illustrative sample data — not live stats. Stands in for a future
// POST /comparisons/player response.
export const kudusVsSaka: PlayerComparison = {
  playerA: { name: "Kudus", initials: "MK" },
  playerB: { name: "Saka", initials: "BS" },
  context: "Right-wing impact this season",
  stats: [
    { label: "Goals", a: 8, b: 12 },
    { label: "Assists", a: 6, b: 10 },
    { label: "Chances Created", a: 42, b: 38 },
    { label: "Dribbles Completed", a: 61, b: 34 },
  ],
  finalVerdict:
    "Saka currently has the edge in consistency and output; Kudus has the edge in ball-carrying and unpredictability. Choose Saka for a structured possession system, Kudus for direct ball progression and chaos creation.",
};

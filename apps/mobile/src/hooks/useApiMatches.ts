import { useEffect, useState, useCallback } from "react";
import { api } from "../api/client";
import { ApiMatch } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { sampleMatches } from "../data/sampleMatches";
import { MatchInsight } from "../types";

// Adapts a real backend Match (which may or may not have a generated
// insight yet) into the same shape the existing MatchCard/InsightPreview
// components already render. Missing insight fields get honest
// placeholders, not invented content.
export function apiMatchToView(m: ApiMatch): MatchInsight {
  return {
    id: m.id,
    competition: m.competition,
    isCompetitive: m.isCompetitive,
    confidence: m.insight?.confidence ?? "Basic",
    home: m.homeTeam.name,
    away: m.awayTeam.name,
    score: m.homeScore != null && m.awayScore != null ? `${m.homeScore}-${m.awayScore}` : "-",
    date: new Date(m.kickoff).toLocaleDateString(),
    simpleSummary: m.insight?.simpleSummary ?? "Insight not generated yet — open the match to generate one.",
    whyItHappened: m.insight?.whyItHappened ?? [],
    keyMoment: m.insight?.keyMoment ?? "",
    bestPlayer: { name: "", note: m.insight?.bestPlayerReason ?? "" },
  };
}

export function useApiMatches() {
  const { token } = useAuth();
  const [matches, setMatches] = useState<MatchInsight[]>([]);
  const [source, setSource] = useState<"api" | "sample" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const apiMatches = await api.get<ApiMatch[]>("/matches", token);
      setMatches(apiMatches.map(apiMatchToView));
      setSource("api");
      setError(null);
    } catch (e) {
      // Real network/server error — fall back to sample data so the rest
      // of the app is still usable/demoable, but say so rather than
      // silently pretending this is live.
      setMatches(Object.values(sampleMatches));
      setSource("sample");
      setError("Couldn't reach the FootyIQ server — showing sample matches.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return { matches, source, loading, error, reload: load };
}

import { useCallback, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { api } from "../api/client";
import { HomeFeed } from "../api/types";
import { useAuth } from "../auth/AuthContext";

const HOME_CACHE_KEY = "footyiq_home_feed_cache";

const fallbackHomeFeed: HomeFeed = {
  greeting: "Good evening, Analyst",
  subtitle: "Here's what football means today.",
  heroCard: {
    type: "trending_debate",
    title: "No major matches right now",
    description:
      "Your football intelligence feed is ready: facts, comparisons, debates and African player watch.",
    ctaLabel: "Explore Feed",
  },
  todayMatches: [
    {
      id: "ghana-nigeria-preview",
      competition: "International",
      teamA: "Ghana",
      teamB: "Nigeria",
      kickoffOrScore: "Today, 7:00 PM",
      status: "Preview",
      insightTag: "High-pressure rivalry match",
      ctaLabel: "View Match Facts",
    },
  ],
  aiInsights: [
    {
      id: "possession-control",
      label: "AI Insight",
      title: "Why teams lose with more possession",
      explanation:
        "A team can control the ball without controlling danger. FootyIQ looks at chance quality, tempo and defensive gaps.",
      tags: ["Tactical", "Football IQ", "Explainer"],
      ctaLabel: "Explain More",
    },
  ],
  trendingComparisons: [
    {
      id: "kudus-saka",
      playerA: { name: "Kudus", initials: "MK" },
      playerB: { name: "Saka", initials: "BS" },
      topic: "Right-wing impact this season",
      verdictPreview:
        "Saka leads in consistency. Kudus leads in ball-carrying and unpredictability.",
      ctaLabel: "Compare Now",
    },
    {
      id: "haaland-mbappe",
      playerA: { name: "Haaland", initials: "EH" },
      playerB: { name: "Mbappe", initials: "KM" },
      topic: "Elite finishing vs all-zone threat",
      verdictPreview:
        "Haaland is the sharper box finisher. Mbappe creates more threat across zones.",
      ctaLabel: "Compare Now",
    },
  ],
  debateOfTheDay: {
    id: "kudus-underrated",
    question: "Is Kudus underrated?",
    preview:
      "The answer depends on whether you value output alone or ball-carrying, pressure resistance and chance creation.",
    primaryCtaLabel: "View Verdict",
    secondaryCtaLabel: "Ask Your Take",
  },
  dailyFacts: [
    {
      id: "possession-fact",
      category: "Tactical Fact",
      title: "Possession does not always mean control.",
      explanation:
        "A team can dominate the ball but still fail to create dangerous chances.",
      ctaLabel: "Explain More",
    },
    {
      id: "transition-fact",
      category: "Match Reading",
      title: "Transitions reveal who is really balanced.",
      explanation:
        "The moment after losing the ball shows whether a team’s structure is secure or fragile.",
      ctaLabel: "Explain More",
    },
  ],
  africanWatch: [
    {
      id: "mohammed-kudus",
      playerName: "Mohammed Kudus",
      club: "West Ham",
      country: "Ghana",
      summary:
        "Latest form: strong ball carrying, two-way pressure and repeated threat from the right half-space.",
      formTag: "Rising",
      ctaLabel: "View Player Report",
    },
    {
      id: "victor-osimhen",
      playerName: "Victor Osimhen",
      club: "Galatasaray",
      country: "Nigeria",
      summary:
        "Still elite at attacking space, crosses and second balls inside the penalty area.",
      formTag: "Elite threat",
      ctaLabel: "View Player Report",
    },
  ],
  savedRecommendations: [
    {
      id: "saved-kudus-saka",
      title: "Continue Kudus vs Saka",
      description:
        "A useful comparison if you follow Ghana, Arsenal or right-wing creators.",
      ctaLabel: "Continue",
    },
  ],
};

export function useHomeFeed() {
  const { token } = useAuth();
  const [feed, setFeed] = useState<HomeFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [source, setSource] = useState<"api" | "cache" | "fallback" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (mode === "refresh") setRefreshing(true);
      else setLoading(true);

      try {
        const nextFeed = await api.get<HomeFeed>("/home", token);
        setFeed(nextFeed);
        setSource("api");
        setError(null);
        await SecureStore.setItemAsync(
          HOME_CACHE_KEY,
          JSON.stringify(nextFeed),
        ).catch(() => undefined);
      } catch {
        const cached = await SecureStore.getItemAsync(HOME_CACHE_KEY).catch(
          () => null,
        );
        if (cached) {
          try {
            setFeed(JSON.parse(cached) as HomeFeed);
            setSource("cache");
            setError("Offline mode - showing your last FootyIQ feed.");
            return;
          } catch {
            await SecureStore.deleteItemAsync(HOME_CACHE_KEY).catch(
              () => undefined,
            );
          }
        }

        setFeed(fallbackHomeFeed);
        setSource("fallback");
        setError("Couldn't reach FootyIQ - showing a ready intelligence feed.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  useEffect(() => {
    load();
  }, [load]);

  return {
    feed,
    loading,
    refreshing,
    source,
    error,
    reload: () => load("refresh"),
  };
}

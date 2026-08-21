import { useCallback, useEffect, useMemo, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { api } from "../api/client";
import { MatchFilter, MatchesResponse, MatchTab } from "../types/matches";
import { useAuth } from "../auth/AuthContext";

const MATCHES_CACHE_KEY = "footyiq_matches_feed_cache";

const fallbackMatches: MatchesResponse = {
  lastUpdated: new Date().toISOString(),
  activeTab: "today",
  activeFilter: "all",
  groups: [
    {
      title: "Your Matches",
      description: "Matches connected to your football world",
      items: [
        {
          id: "ghana-nigeria-preview",
          competition: {
            id: "afcon",
            name: "AFCON Qualifier",
            country: "Africa",
          },
          homeTeam: { id: "ghana", name: "Ghana", shortName: "GHA" },
          awayTeam: { id: "nigeria", name: "Nigeria", shortName: "NGA" },
          status: "UPCOMING",
          kickoffTime: new Date().toISOString(),
          score: { home: null, away: null },
          aiTag: "Midfield control could decide this match",
          primaryCta: "View Preview",
          secondaryCta: "5 Match Facts",
          keyPlayerToWatch: "Mohammed Kudus",
          tacticalQuestion: "Can Ghana stop Nigeria's wide transitions?",
          hasInsight: false,
          isFavouriteRelevant: true,
          isAfricanWatchRelevant: true,
          notificationEnabled: false,
        },
      ],
    },
    {
      title: "African Watch",
      description: "Player context even when live data is quiet",
      items: [
        {
          id: "west-ham-kudus-watch",
          competition: {
            id: "premier_league",
            name: "Premier League",
            country: "England",
          },
          homeTeam: { id: "west_ham", name: "West Ham", shortName: "WHU" },
          awayTeam: { id: "tottenham", name: "Tottenham", shortName: "TOT" },
          status: "UPCOMING",
          kickoffTime: new Date(Date.now() + 86400000).toISOString(),
          score: { home: null, away: null },
          aiTag: "Kudus ball-carrying could be West Ham's pressure release",
          primaryCta: "View Preview",
          secondaryCta: "5 Match Facts",
          keyPlayerToWatch: "Mohammed Kudus",
          tacticalQuestion:
            "Can Spurs trap West Ham before Kudus escapes pressure?",
          hasInsight: false,
          isFavouriteRelevant: true,
          isAfricanWatchRelevant: true,
          notificationEnabled: false,
        },
      ],
    },
  ],
  fallbackContent: {
    dailyFact: {
      title: "Possession does not always mean control",
      description:
        "A team can dominate the ball but still create fewer dangerous chances.",
    },
    trendingComparison: {
      title: "Kudus vs Saka",
      description: "Right-wing impact this season",
    },
    debateOfTheDay: {
      question: "Why do teams lose with more possession?",
    },
    africanWatch: {
      title: "Semenyo performance report",
      description:
        "Direct running and transition threat remain his biggest weapons.",
    },
  },
};

function formatDateParam(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildMatchesPath(
  tab: MatchTab,
  filter: MatchFilter,
  date: Date,
  searchQuery: string,
) {
  const params = new URLSearchParams({
    date: formatDateParam(date),
    filter,
  });
  if (searchQuery.trim()) params.set("search", searchQuery.trim());

  if (tab === "live") return `/matches/live?${params.toString()}`;
  if (tab === "favourites") return `/matches/favourites?${params.toString()}`;

  params.set("tab", tab);
  return `/matches?${params.toString()}`;
}

export function useMatches({
  activeTab,
  activeFilter,
  selectedDate,
  searchQuery,
}: {
  activeTab: MatchTab;
  activeFilter: MatchFilter;
  selectedDate: Date;
  searchQuery: string;
}) {
  const { token } = useAuth();
  const [data, setData] = useState<MatchesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<"api" | "cache" | "fallback" | null>(
    null,
  );

  const requestPath = useMemo(
    () => buildMatchesPath(activeTab, activeFilter, selectedDate, searchQuery),
    [activeFilter, activeTab, searchQuery, selectedDate],
  );

  const load = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (mode === "refresh") setRefreshing(true);
      else setLoading(true);

      try {
        const response = await api.get<MatchesResponse>(requestPath, token);
        setData(response);
        setSource("api");
        setError(null);
        await SecureStore.setItemAsync(
          MATCHES_CACHE_KEY,
          JSON.stringify(response),
        ).catch(() => undefined);
      } catch {
        const cached = await SecureStore.getItemAsync(MATCHES_CACHE_KEY).catch(
          () => null,
        );
        if (cached) {
          try {
            setData(JSON.parse(cached) as MatchesResponse);
            setSource("cache");
            setError(
              "Couldn't refresh live matches. Showing cached match intelligence.",
            );
            return;
          } catch {
            await SecureStore.deleteItemAsync(MATCHES_CACHE_KEY).catch(
              () => undefined,
            );
          }
        }

        setData(fallbackMatches);
        setSource("fallback");
        setError(
          "Couldn't reach FootyIQ. Showing a ready match intelligence feed.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [requestPath, token],
  );

  useEffect(() => {
    load();
  }, [load]);

  return {
    data,
    loading,
    refreshing,
    error,
    source,
    reload: () => load("refresh"),
  };
}

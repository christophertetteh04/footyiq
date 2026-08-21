import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { colors, radius, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { Screen, TopBar, Card } from "../components/Layout";
import { Chip } from "../components/Chip";
import { RootNav, MatchInsightRoute } from "../navigation/types";
import { api, ApiError } from "../api/client";
import { ApiMatch } from "../api/types";
import { useAuth } from "../auth/AuthContext";

export function MatchInsightScreen() {
  const navigation = useNavigation<RootNav>();
  const route = useRoute<MatchInsightRoute>();
  const { token } = useAuth();
  const onBack = () => navigation.goBack();

  const [match, setMatch] = useState<ApiMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const m = await api.get<ApiMatch>(
        `/matches/${route.params.matchId}`,
        token,
      );
      setMatch(m);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't load this match.");
    } finally {
      setLoading(false);
    }
  }, [route.params.matchId, token]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleGenerate() {
    setGenerating(true);
    setError(null);
    try {
      // This is a real call into the AI Explainer pipeline — Context
      // Builder, OpenAI structured output, then the Grounding Validator —
      // not a canned response. It can genuinely fail (missing OPENAI_API_KEY,
      // the match not being FINISHED, thin data), and those errors surface
      // here rather than being swallowed.
      await api.post(
        `/matches/${route.params.matchId}/generate-insight`,
        undefined,
        token,
      );
      await load();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "Couldn't generate an insight for this match.",
      );
    } finally {
      setGenerating(false);
    }
  }

  if (loading) {
    return (
      <Screen>
        <TopBar title="Match Insight" onBack={onBack} />
        <ActivityIndicator
          color={colors.amber}
          style={{ marginTop: spacing.xxl }}
        />
      </Screen>
    );
  }

  if (!match) {
    return (
      <Screen>
        <TopBar title="Match Insight" onBack={onBack} />
        <View style={{ padding: spacing.lg }}>
          <Text style={styles.muted}>{error ?? "Match not found."}</Text>
        </View>
      </Screen>
    );
  }

  const score =
    match.homeScore != null && match.awayScore != null
      ? `${match.homeScore}-${match.awayScore}`
      : "-";

  return (
    <Screen>
      <TopBar
        title="Match Insight"
        onBack={onBack}
        right={
          <View style={{ flexDirection: "row", gap: 14 }}>
            <Ionicons name="share-outline" size={17} color={colors.muted} />
            <Ionicons name="bookmark-outline" size={17} color={colors.muted} />
          </View>
        }
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
        <View style={styles.scoreBlock}>
          <Text style={styles.teams}>
            {match.homeTeam.name}{" "}
            <Text style={{ color: colors.muted }}>vs</Text>{" "}
            {match.awayTeam.name}
          </Text>
          <Text style={styles.score}>{score}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            <Chip>{match.isCompetitive ? "Competitive" : "Friendly"}</Chip>
            {match.insight ? (
              <Chip tone="amber">{`${match.insight.confidence} confidence`}</Chip>
            ) : null}
          </View>
        </View>

        <View style={styles.body}>
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {!match.insight ? (
            <Card>
              <Text style={styles.muted}>
                {match.status === "FINISHED"
                  ? "No insight generated yet for this match."
                  : "FootyIQ only explains finished matches — check back after full-time."}
              </Text>
              {match.status === "FINISHED" && (
                <TouchableOpacity
                  style={styles.generateButton}
                  onPress={handleGenerate}
                  disabled={generating}
                >
                  {generating ? (
                    <ActivityIndicator color={colors.amber} />
                  ) : (
                    <Text style={styles.generateButtonText}>
                      Generate Insight
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </Card>
          ) : (
            <>
              <Card label="Simple Summary">
                <Text style={styles.summary}>
                  {match.insight.simpleSummary}
                </Text>
              </Card>

              {match.insight.whyItHappened.length > 0 && (
                <Card label="Why It Happened">
                  {match.insight.whyItHappened.map((w, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <Text style={styles.bulletMark}>—</Text>
                      <Text style={styles.bulletText}>{w}</Text>
                    </View>
                  ))}
                </Card>
              )}

              {match.insight.keyMoment && (
                <Card label="Key Moment">
                  <Text style={styles.muted}>{match.insight.keyMoment}</Text>
                </Card>
              )}

              {match.insight.bestPlayerReason && (
                <Card label="Best Player">
                  <Text style={styles.muted}>
                    {match.insight.bestPlayerReason}
                  </Text>
                </Card>
              )}

              {!match.isCompetitive && (
                <View style={styles.caveat}>
                  <Text style={styles.caveatText}>
                    Friendly match — treat this as a lighter-stakes explanation,
                    not full-strength tactical form.
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scoreBlock: { alignItems: "center", paddingTop: 28, paddingBottom: 20 },
  teams: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.text,
    marginBottom: 6,
  },
  score: { fontFamily: fonts.scoreboard, fontSize: 48, color: colors.amber },
  body: { paddingHorizontal: spacing.lg, paddingTop: 8 },
  summary: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.text,
    lineHeight: 21,
  },
  muted: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    color: colors.muted,
    lineHeight: 20,
  },
  bulletRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  bulletMark: { color: colors.amber, fontFamily: fonts.body },
  bulletText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13.5,
    color: colors.muted,
    lineHeight: 20,
  },
  caveat: {
    backgroundColor: colors.chipBg,
    borderRadius: radius.card,
    padding: 14,
    marginBottom: 12,
  },
  caveatText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 18,
  },
  errorBox: {
    backgroundColor: "rgba(201,112,102,0.12)",
    borderRadius: radius.card,
    padding: 12,
    marginBottom: 12,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.danger,
    lineHeight: 18,
  },
  generateButton: {
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    borderRadius: radius.control,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: spacing.md,
  },
  generateButtonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 13,
    color: colors.amber,
  },
});

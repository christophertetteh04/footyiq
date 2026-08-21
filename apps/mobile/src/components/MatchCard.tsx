import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors, radius, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { Chip } from "./Chip";
import { MatchInsight } from "../types";

export function MatchCard({
  m,
  onOpen,
}: {
  m: MatchInsight;
  onOpen: (id: string) => void;
}) {
  return (
    <View style={styles.card}>
      <Chip>{m.competition}</Chip>
      <Text style={styles.teams}>
        {m.home} <Text style={styles.vs}>vs</Text> {m.away}
      </Text>
      <Text style={styles.score}>{m.score}</Text>
      <TouchableOpacity style={styles.button} onPress={() => onOpen(m.id)}>
        <Text style={styles.buttonText}>Explain Match</Text>
      </TouchableOpacity>
    </View>
  );
}

export function InsightPreview({
  m,
  onOpen,
}: {
  m: MatchInsight;
  onOpen: (id: string) => void;
}) {
  const [homeScore, awayScore] = m.score.split("-").map(Number);
  const winner = awayScore > homeScore ? m.away : m.home;
  return (
    <View
      style={[styles.card, { minWidth: undefined, marginBottom: spacing.md }]}
    >
      <View style={{ flexDirection: "row", gap: 6, marginBottom: 8 }}>
        <Chip tone="amber">AI Insight</Chip>
        <Chip>{m.isCompetitive ? "Competitive" : "Friendly"}</Chip>
      </View>
      <Text style={styles.insightTitle}>Why {winner} won</Text>
      <Text style={styles.insightBody} numberOfLines={2}>
        {m.simpleSummary}
      </Text>
      <TouchableOpacity onPress={() => onOpen(m.id)}>
        <Text style={styles.readMore}>Read full breakdown →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
    minWidth: 220,
  },
  teams: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.text,
    marginTop: 10,
  },
  vs: { color: colors.muted },
  score: {
    fontFamily: fonts.scoreboard,
    fontSize: 34,
    color: colors.amber,
    marginTop: 4,
    marginBottom: 12,
  },
  button: {
    backgroundColor: colors.amberSoft,
    borderColor: colors.amberBorder,
    borderWidth: 1,
    borderRadius: radius.control,
    paddingVertical: 8,
    alignItems: "center",
  },
  buttonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.amber,
  },
  insightTitle: {
    fontFamily: fonts.bodySemibold,
    fontSize: 15,
    color: colors.text,
    marginBottom: 6,
  },
  insightBody: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
    lineHeight: 19,
    marginBottom: 10,
  },
  readMore: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.amber,
  },
});

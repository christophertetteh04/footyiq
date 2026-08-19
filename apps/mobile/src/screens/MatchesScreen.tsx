import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { colors, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { TopBar, Card } from "../components/Layout";
import { Chip } from "../components/Chip";
import { upcomingFixture } from "../data/sampleMatches";
import { MatchInsight } from "../types";
import { RootNav } from "../navigation/types";
import { useApiMatches } from "../hooks/useApiMatches";

const TABS = ["Live", "Today", "Finished", "Favourites"] as const;

export function MatchesScreen() {
  const navigation = useNavigation<RootNav>();
  const onOpenMatch = (matchId: string) => navigation.navigate("MatchInsight", { matchId });
  const [filter, setFilter] = useState<(typeof TABS)[number]>("Finished");
  const { matches, loading, error } = useApiMatches();

  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Matches" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabRow}>
        {TABS.map((t) => {
          const active = filter === t;
          return (
            <TouchableOpacity key={t} onPress={() => setFilter(t)} style={[styles.tab, active && styles.tabActive]}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content}>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {loading ? (
          <ActivityIndicator color={colors.amber} style={{ marginTop: spacing.xxl }} />
        ) : filter === "Finished" || filter === "Favourites" ? (
          matches.length > 0 ? (
            matches.map((m) => <MatchRow key={m.id} m={m} onOpen={onOpenMatch} />)
          ) : (
            <Text style={styles.errorText}>No finished matches yet.</Text>
          )
        ) : (
          <Card>
            <Chip>Upcoming</Chip>
            <Text style={styles.fixtureTeams}>
              {upcomingFixture.home} vs {upcomingFixture.away}
            </Text>
            <Text style={styles.fixtureKickoff}>{upcomingFixture.kickoff}</Text>
            <Text style={styles.fixtureNote}>{upcomingFixture.note}</Text>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

function MatchRow({ m, onOpen }: { m: MatchInsight; onOpen: (id: string) => void }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Chip>{m.competition}</Chip>
        <Text style={styles.rowTeams}>
          {m.home} vs {m.away}
        </Text>
        <Text style={styles.rowScore}>{m.score}</Text>
      </View>
      <TouchableOpacity style={styles.explainButton} onPress={() => onOpen(m.id)}>
        <Text style={styles.explainText}>Explain</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tabRow: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, marginBottom: spacing.md, flexGrow: 0 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginRight: 8,
  },
  tabActive: { backgroundColor: colors.amberSoft, borderColor: colors.amberBorder },
  tabText: { fontFamily: fonts.bodySemibold, fontSize: 12, color: colors.muted },
  tabTextActive: { color: colors.amber },
  content: { paddingHorizontal: spacing.lg, paddingBottom: 110 },
  errorText: { fontFamily: fonts.body, fontSize: 12.5, color: colors.muted, marginBottom: spacing.md },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 18,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  rowTeams: { fontFamily: fonts.body, fontSize: 13, color: colors.text, marginTop: 8 },
  rowScore: { fontFamily: fonts.scoreboard, fontSize: 26, color: colors.amber },
  explainButton: {
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  explainText: { fontFamily: fonts.bodySemibold, fontSize: 12, color: colors.amber },
  fixtureTeams: { fontFamily: fonts.body, fontSize: 13, color: colors.text, marginTop: 8, marginBottom: 4 },
  fixtureKickoff: { fontFamily: fonts.scoreboard, fontSize: 22, color: colors.muted, marginBottom: 8 },
  fixtureNote: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, lineHeight: 17 },
});

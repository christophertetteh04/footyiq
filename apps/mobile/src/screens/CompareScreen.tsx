import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { TopBar, Card, SectionLabel } from "../components/Layout";
import { kudusVsSaka } from "../data/samplePlayers";

const COMPARISON_TYPES = ["Player vs Player", "Team vs Team", "Manager vs Manager"];

export function CompareScreen() {
  const [stage, setStage] = useState<"home" | "result">("home");

  if (stage === "home") {
    return (
      <View style={{ flex: 1 }}>
        <TopBar title="Compare" />
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.intro}>Choose players, teams or managers and get a data-backed verdict.</Text>
          {COMPARISON_TYPES.map((t, i) => (
            <TouchableOpacity
              key={t}
              style={styles.typeRow}
              onPress={() => i === 0 && setStage("result")}
            >
              <Text style={styles.typeText}>{t}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </TouchableOpacity>
          ))}
          <SectionLabel>Trending</SectionLabel>
          <TouchableOpacity style={styles.trendingCard} onPress={() => setStage("result")}>
            <Text style={styles.typeText}>Kudus vs Saka</Text>
            <Text style={styles.trendingSub}>{kudusVsSaka.context}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return <CompareResult onBack={() => setStage("home")} />;
}

function CompareResult({ onBack }: { onBack: () => void }) {
  const { playerA, playerB, stats, finalVerdict } = kudusVsSaka;

  return (
    <View style={{ flex: 1 }}>
      <TopBar
        title="Kudus vs Saka"
        onBack={onBack}
        right={<Ionicons name="swap-horizontal" size={17} color={colors.muted} />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.vsRow}>
          <View style={styles.playerBlock}>
            <View style={[styles.playerAvatar, { backgroundColor: colors.amberSoft, borderColor: colors.amber }]}>
              <Text style={[styles.playerAvatarText, { color: colors.amber }]}>{playerA.initials}</Text>
            </View>
            <Text style={styles.playerName}>{playerA.name}</Text>
          </View>
          <Text style={styles.vsText}>VS</Text>
          <View style={styles.playerBlock}>
            <View style={[styles.playerAvatar, { backgroundColor: colors.slateSoft, borderColor: colors.slate }]}>
              <Text style={[styles.playerAvatarText, { color: colors.slate }]}>{playerB.initials}</Text>
            </View>
            <Text style={styles.playerName}>{playerB.name}</Text>
          </View>
        </View>

        <Card label="Season Output">
          {stats.map((r) => {
            const max = Math.max(r.a, r.b);
            return (
              <View key={r.label} style={{ marginBottom: 16 }}>
                <Text style={styles.statLabel}>{r.label.toUpperCase()}</Text>
                <View style={styles.statBarRow}>
                  <Text style={[styles.statValue, { color: colors.amber, textAlign: "right" }]}>{r.a}</Text>
                  <View style={styles.barTrackLeft}>
                    <View
                      style={[
                        styles.barFillLeft,
                        { width: `${(r.a / max) * 100}%`, backgroundColor: colors.amber },
                      ]}
                    />
                  </View>
                  <View style={styles.barTrackRight}>
                    <View
                      style={[
                        styles.barFillRight,
                        { width: `${(r.b / max) * 100}%`, backgroundColor: colors.slate },
                      ]}
                    />
                  </View>
                  <Text style={[styles.statValue, { color: colors.slate }]}>{r.b}</Text>
                </View>
              </View>
            );
          })}
        </Card>

        <Card label="Final Verdict">
          <Text style={styles.verdictText}>{finalVerdict}</Text>
          <TouchableOpacity style={styles.shareButton}>
            <Text style={styles.shareText}>Share Verdict</Text>
          </TouchableOpacity>
        </Card>

        <Text style={styles.disclaimer}>Illustrative sample data for demo purposes.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 110 },
  intro: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginBottom: 20 },
  typeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 18,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  typeText: { fontFamily: fonts.bodyMedium, fontSize: 13.5, color: colors.text },
  trendingCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 18,
    padding: spacing.lg,
  },
  trendingSub: { fontFamily: fonts.body, fontSize: 11.5, color: colors.muted, marginTop: 4 },
  vsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 24, marginBottom: 24 },
  playerBlock: { alignItems: "center" },
  playerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  playerAvatarText: { fontFamily: fonts.scoreboard, fontSize: 20 },
  playerName: { fontFamily: fonts.bodySemibold, fontSize: 12.5, color: colors.text },
  vsText: { fontFamily: fonts.scoreboard, fontSize: 22, color: colors.muted },
  statLabel: {
    fontFamily: fonts.bodySemibold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.muted,
    textAlign: "center",
    marginBottom: 6,
  },
  statBarRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  statValue: { fontFamily: fonts.scoreboard, fontSize: 18, width: 32 },
  barTrackLeft: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.chipBg,
    overflow: "hidden",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  barFillLeft: { height: "100%", borderRadius: 999 },
  barTrackRight: { flex: 1, height: 6, borderRadius: 999, backgroundColor: colors.chipBg, overflow: "hidden" },
  barFillRight: { height: "100%", borderRadius: 999 },
  verdictText: { fontFamily: fonts.body, fontSize: 13.5, color: colors.text, lineHeight: 20, marginBottom: 12 },
  shareButton: {
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  shareText: { fontFamily: fonts.bodySemibold, fontSize: 12, color: colors.amber },
  disclaimer: { fontFamily: fonts.body, fontSize: 10, color: colors.mutedDim, textAlign: "center", marginTop: 4 },
});

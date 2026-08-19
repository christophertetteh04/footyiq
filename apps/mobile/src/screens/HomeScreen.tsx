import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { colors, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { SectionLabel, Card } from "../components/Layout";
import { Chip } from "../components/Chip";
import { MatchCard, InsightPreview } from "../components/MatchCard";
import { RootNav } from "../navigation/types";
import { useApiMatches } from "../hooks/useApiMatches";
import { useAuth } from "../auth/AuthContext";

export function HomeScreen() {
  const navigation = useNavigation<RootNav>();
  const { user } = useAuth();
  const { matches, loading, error } = useApiMatches();
  const onOpenMatch = (matchId: string) => navigation.navigate("MatchInsight", { matchId });
  const onOpenProfile = () => navigation.navigate("Profile");

  const insightMatches = matches.filter((m) => m.whyItHappened.length > 0);
  const initial = (user?.displayName || user?.email || "?")[0]?.toUpperCase() ?? "?";

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>GOOD EVENING</Text>
          <Text style={styles.headline}>What football means today</Text>
        </View>
        <TouchableOpacity style={styles.avatar} onPress={onOpenProfile}>
          <Text style={styles.avatarText}>{initial}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={15} color={colors.muted} />
          <Text style={styles.searchPlaceholder}>Search players, teams, matches…</Text>
        </View>
        <View style={styles.bellBox}>
          <Ionicons name="notifications-outline" size={17} color={colors.muted} />
        </View>
      </View>

      {error ? (
        <View style={styles.banner}>
          <Ionicons name="cloud-offline-outline" size={14} color={colors.muted} />
          <Text style={styles.bannerText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator color={colors.amber} style={{ marginVertical: spacing.xxl }} />
      ) : (
        <>
          <SectionLabel>Recent matches</SectionLabel>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.matchRow}>
            {matches.map((m, i) => (
              <View key={m.id} style={i < matches.length - 1 ? { marginRight: spacing.md } : undefined}>
                <MatchCard m={m} onOpen={onOpenMatch} />
              </View>
            ))}
          </ScrollView>

          <View style={{ height: spacing.xl }} />

          <SectionLabel>AI Match Insights</SectionLabel>
          {insightMatches.length > 0 ? (
            insightMatches.map((m) => <InsightPreview key={m.id} m={m} onOpen={onOpenMatch} />)
          ) : (
            <Text style={styles.emptyText}>No generated insights yet — open a match to generate one.</Text>
          )}
        </>
      )}

      <SectionLabel>African Watch</SectionLabel>
      <Card>
        <Chip tone="amber">Title Decider</Chip>
        <Text style={styles.watchTitle}>Medeama clinch second GPL title in three seasons</Text>
        <Text style={styles.watchBody}>
          Kelvin Obeng and Derrick Fordjour both scored twice as Medeama secured the crown with a game to spare.
        </Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: 110 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.xxl },
  greeting: { fontFamily: fonts.bodySemibold, fontSize: 11, letterSpacing: 1, color: colors.muted, marginBottom: 2 },
  headline: { fontFamily: fonts.scoreboard, fontSize: 26, color: colors.text },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: colors.amberSoft,
    borderWidth: 1.5,
    borderColor: colors.amberBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontFamily: fonts.scoreboard, color: colors.amber, fontSize: 16 },
  searchRow: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.lg },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  searchPlaceholder: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  bellBox: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    padding: 11,
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.chipBg,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: spacing.lg,
  },
  bannerText: { fontFamily: fonts.body, fontSize: 11.5, color: colors.muted, flex: 1 },
  matchRow: { marginBottom: spacing.xl },
  emptyText: { fontFamily: fonts.body, fontSize: 12.5, color: colors.muted, marginBottom: spacing.md },
  watchTitle: { fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.text, marginTop: 8, marginBottom: 4 },
  watchBody: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, lineHeight: 18 },
});

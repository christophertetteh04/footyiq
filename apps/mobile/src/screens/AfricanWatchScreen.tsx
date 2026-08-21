import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { colors, radius, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { Screen, TopBar, Card, SectionLabel } from "../components/Layout";
import { Chip } from "../components/Chip";

const GHANAIAN_PLAYERS = ["Kudus", "Partey", "Semenyo"];

export function AfricanWatchScreen() {
  return (
    <Screen>
      <TopBar title="African Watch" />
      <ScrollView contentContainerStyle={styles.content}>
        <SectionLabel>Ghanaian players abroad</SectionLabel>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: spacing.xl }}
        >
          {GHANAIAN_PLAYERS.map((n) => (
            <View key={n} style={styles.playerChip}>
              <View style={styles.playerAvatar}>
                <Text style={styles.playerAvatarText}>{n[0]}</Text>
              </View>
              <Text style={styles.playerChipName}>{n}</Text>
            </View>
          ))}
        </ScrollView>

        <SectionLabel>Ghana Premier League</SectionLabel>
        <Card>
          <Chip tone="amber">Title Decider</Chip>
          <Text style={styles.cardTitle}>
            Medeama clinch second GPL title in three seasons
          </Text>
          <Text style={styles.cardBody}>
            Sealed with a match to spare after a 5-2 win over Heart of Lions.
          </Text>
        </Card>

        <SectionLabel>Black Stars Hub</SectionLabel>
        <Card>
          <Text style={styles.cardBody}>
            Squad form, best XI suggestions and qualification tracking.
          </Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 110,
  },
  playerChip: {
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.card,
    padding: 12,
    marginRight: spacing.md,
    minWidth: 90,
  },
  playerAvatar: {
    width: 40,
    height: 40,
    borderRadius: radius.avatar,
    backgroundColor: colors.amberSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  playerAvatarText: {
    fontFamily: fonts.scoreboard,
    fontSize: 16,
    color: colors.amber,
  },
  playerChipName: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.text,
  },
  cardTitle: {
    fontFamily: fonts.bodySemibold,
    fontSize: 14,
    color: colors.text,
    marginTop: 8,
    marginBottom: 4,
  },
  cardBody: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
  },
});

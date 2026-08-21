import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { colors, radius, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { Screen, TopBar, SectionLabel } from "../components/Layout";
import { Chip } from "../components/Chip";
import { RootNav } from "../navigation/types";
import { useAuth } from "../auth/AuthContext";

const FAVOURITE_TEAMS = ["Black Stars", "Arsenal", "Asante Kotoko"];

const SETTINGS_ROWS: { icon: keyof typeof Ionicons.glyphMap; label: string }[] =
  [
    { icon: "star-outline", label: "Saved Insights" },
    { icon: "notifications-outline", label: "Notifications" },
    { icon: "settings-outline", label: "Settings" },
  ];

export function ProfileScreen() {
  const navigation = useNavigation<RootNav>();
  const { user, logout } = useAuth();
  const onBack = () => navigation.goBack();
  const displayName = user?.displayName || user?.email || "Account";
  const initial = displayName[0]?.toUpperCase() ?? "?";

  return (
    <Screen>
      <TopBar title="Profile" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View>
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.plan}>Free plan</Text>
          </View>
        </View>

        <SectionLabel>Favourite teams</SectionLabel>
        <View style={styles.chipRow}>
          {FAVOURITE_TEAMS.map((t) => (
            <Chip key={t} tone="slate">
              {t}
            </Chip>
          ))}
        </View>

        <View style={{ marginTop: spacing.xl }}>
          {SETTINGS_ROWS.map(({ icon, label }) => (
            <TouchableOpacity key={label} style={styles.row}>
              <View style={styles.rowLeft}>
                <Ionicons name={icon} size={16} color={colors.muted} />
                <Text style={styles.rowLabel}>{label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={15} color={colors.muted} />
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.rowLeft, { paddingVertical: 14 }]}
            onPress={logout}
          >
            <Ionicons name="log-out-outline" size={16} color={colors.danger} />
            <Text style={[styles.rowLabel, { color: colors.danger }]}>
              Sign out
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: 110,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: spacing.xl,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.avatar,
    backgroundColor: colors.amberSoft,
    borderWidth: 1.5,
    borderColor: colors.amberBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: fonts.scoreboard,
    fontSize: 22,
    color: colors.amber,
  },
  name: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.text },
  plan: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  rowLabel: { fontFamily: fonts.body, fontSize: 13.5, color: colors.text },
});

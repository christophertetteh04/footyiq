import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  TextInput,
  Share,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { colors, radius, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { Screen } from "../components/Layout";
import { useMatches } from "../hooks/useMatches";
import {
  MatchCardData,
  MatchFilter,
  MatchGroup,
  MatchStatus,
  MatchTab,
  MatchesResponse,
} from "../types/matches";
import type { RootNav } from "../navigation/types";

const TABS: { key: MatchTab; label: string }[] = [
  { key: "live", label: "Live" },
  { key: "today", label: "Today" },
  { key: "tomorrow", label: "Tomorrow" },
  { key: "finished", label: "Finished" },
  { key: "favourites", label: "Favourites" },
];

const FILTERS: { key: MatchFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "epl", label: "EPL" },
  { key: "champions_league", label: "Champions League" },
  { key: "ghana", label: "Ghana" },
  { key: "afcon", label: "AFCON" },
  { key: "caf", label: "CAF" },
  { key: "europe", label: "Europe" },
  { key: "africa", label: "Africa" },
  { key: "favourites", label: "Favourites" },
];

export function MatchesScreen() {
  const navigation = useNavigation<RootNav>();
  const [activeTab, setActiveTab] = useState<MatchTab>("today");
  const [activeFilter, setActiveFilter] = useState<MatchFilter>("all");
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [notificationIds, setNotificationIds] = useState<Set<string>>(
    new Set(),
  );

  const { data, loading, refreshing, error, source, reload } = useMatches({
    activeTab,
    activeFilter,
    selectedDate,
    searchQuery,
  });

  const groups = data?.groups ?? [];
  const hasMatches = groups.some((group) => group.items.length > 0);
  const lastUpdated = data?.lastUpdated
    ? formatLastUpdated(data.lastUpdated)
    : "";
  const dateChoices = useMemo(
    () => buildDateChoices(selectedDate),
    [selectedDate],
  );

  const updateTab = (tab: MatchTab) => {
    setActiveTab(tab);
    if (tab === "today") setSelectedDate(new Date());
    if (tab === "tomorrow") setSelectedDate(addDays(new Date(), 1));
  };

  const toggleNotification = (id: string) => {
    setNotificationIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openMatch = (match: MatchCardData) => {
    if (match.id.includes("preview") || match.id.includes("watch")) return;
    navigation.navigate("MatchInsight", { matchId: match.id });
  };

  const shareMatch = async (match: MatchCardData) => {
    await Share.share({
      title: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
      message: `${match.homeTeam.name} ${scoreText(match)} ${match.awayTeam.name}\n\n${
        match.aiTag ?? "FootyIQ match intelligence ready."
      }`,
    });
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={reload}
            tintColor={colors.green}
            colors={[colors.green]}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Matches</Text>
            <Text style={styles.subtitle}>
              Fixtures, scores and match intelligence.
            </Text>
          </View>
          <View style={styles.headerActions}>
            <IconButton
              icon="search"
              label="Search matches"
              onPress={() => setSearchOpen((value) => !value)}
            />
            <IconButton
              icon="calendar-outline"
              label="Open date picker"
              onPress={() => setDatePickerOpen((value) => !value)}
            />
            <IconButton icon="options-outline" label="Match settings" />
          </View>
        </View>

        {searchOpen ? (
          <View style={styles.searchBox}>
            <Ionicons name="search" size={16} color={colors.mutedDim} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Arsenal, Ghana, Kudus, AFCON..."
              placeholderTextColor={colors.mutedDim}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              accessibilityLabel="Search teams, players, competitions and countries"
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={colors.mutedDim}
                />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        <View style={styles.dateNav}>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setSelectedDate((date) => addDays(date, -1))}
            accessibilityLabel="Previous day"
          >
            <Ionicons name="chevron-back" size={16} color={colors.muted} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.datePill}
            onPress={() => setSelectedDate(new Date())}
            accessibilityLabel="Jump to today"
          >
            <Text style={styles.datePillLabel}>
              {friendlyDate(selectedDate)}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setSelectedDate((date) => addDays(date, 1))}
            accessibilityLabel="Next day"
          >
            <Ionicons name="chevron-forward" size={16} color={colors.muted} />
          </TouchableOpacity>
        </View>

        {datePickerOpen ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateChoiceRow}
          >
            {dateChoices.map((date) => {
              const active = isSameDay(date, selectedDate);
              return (
                <TouchableOpacity
                  key={date.toISOString()}
                  style={[styles.dateChoice, active && styles.dateChoiceActive]}
                  onPress={() => setSelectedDate(date)}
                >
                  <Text
                    style={[
                      styles.dateChoiceDay,
                      active && styles.dateChoiceTextActive,
                    ]}
                  >
                    {shortWeekday(date)}
                  </Text>
                  <Text
                    style={[
                      styles.dateChoiceDate,
                      active && styles.dateChoiceTextActive,
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => updateTab(tab.key)}
                accessibilityRole="button"
                accessibilityLabel={`${tab.label} matches tab`}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((filter) => {
            const active = activeFilter === filter.key;
            return (
              <TouchableOpacity
                key={filter.key}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setActiveFilter(filter.key)}
                accessibilityRole="button"
                accessibilityLabel={`${filter.label} competition filter`}
              >
                <Text
                  style={[styles.filterText, active && styles.filterTextActive]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.metaRow}>
          <View style={styles.liveDot} />
          <Text style={styles.metaText}>
            {source === "api"
              ? "Live backend feed"
              : source === "cache"
                ? "Cached feed"
                : "Offline fallback"}
          </Text>
          {lastUpdated ? (
            <Text style={styles.metaText}>Updated {lastUpdated}</Text>
          ) : null}
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <View style={{ flex: 1 }}>
              <Text style={styles.errorTitle}>
                {source === "cache"
                  ? "You're offline"
                  : "Couldn't refresh live matches"}
              </Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
            <TouchableOpacity style={styles.retryButton} onPress={reload}>
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {loading && !data ? (
          <MatchesSkeleton />
        ) : hasMatches ? (
          groups.map((group) => (
            <MatchGroupSection
              key={group.title}
              group={group}
              notificationIds={notificationIds}
              onOpen={openMatch}
              onShare={shareMatch}
              onToggleNotification={toggleNotification}
            />
          ))
        ) : (
          <EmptyMatchesState data={data} activeTab={activeTab} />
        )}
      </ScrollView>
    </Screen>
  );
}

function MatchGroupSection({
  group,
  notificationIds,
  onOpen,
  onShare,
  onToggleNotification,
}: {
  group: MatchGroup;
  notificationIds: Set<string>;
  onOpen: (match: MatchCardData) => void;
  onShare: (match: MatchCardData) => void;
  onToggleNotification: (id: string) => void;
}) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle}>{group.title}</Text>
      {group.description ? (
        <Text style={styles.groupDescription}>{group.description}</Text>
      ) : null}
      {group.items.map((match) => (
        <SmartMatchCard
          key={match.id}
          match={match}
          notificationEnabled={
            notificationIds.has(match.id) || match.notificationEnabled
          }
          onOpen={() => onOpen(match)}
          onShare={() => onShare(match)}
          onToggleNotification={() => onToggleNotification(match.id)}
        />
      ))}
    </View>
  );
}

function SmartMatchCard({
  match,
  notificationEnabled,
  onOpen,
  onShare,
  onToggleNotification,
}: {
  match: MatchCardData;
  notificationEnabled: boolean;
  onOpen: () => void;
  onShare: () => void;
  onToggleNotification: () => void;
}) {
  const live = match.status === "LIVE" || match.status === "HT";
  const statusCopy = statusLabel(match.status, match.minute);

  return (
    <TouchableOpacity
      style={[styles.matchCard, live && styles.matchCardLive]}
      onPress={onOpen}
      activeOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={`${match.homeTeam.name} versus ${match.awayTeam.name}. ${statusCopy}. ${
        match.aiTag ?? ""
      }`}
    >
      <View style={styles.cardTopRow}>
        <View>
          <Text style={styles.competition}>{match.competition.name}</Text>
          {match.competition.country ? (
            <Text style={styles.country}>{match.competition.country}</Text>
          ) : null}
        </View>
        <View style={styles.statusCluster}>
          {live ? (
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          ) : null}
          <StatusBadge status={match.status} label={statusCopy} />
          <TouchableOpacity
            style={styles.bellButton}
            onPress={onToggleNotification}
            accessibilityLabel={
              notificationEnabled
                ? "Disable match notifications"
                : "Enable match notifications"
            }
          >
            <Ionicons
              name={
                notificationEnabled ? "notifications" : "notifications-outline"
              }
              size={17}
              color={notificationEnabled ? colors.green : colors.muted}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.scoreRow}>
        <TeamBlock team={match.homeTeam} />
        <View style={styles.scoreBlock}>
          <Text style={styles.score}>{scoreText(match)}</Text>
          <Text style={styles.kickoffText}>{kickoffText(match)}</Text>
        </View>
        <TeamBlock team={match.awayTeam} align="right" />
      </View>

      <View style={styles.markerRow}>
        {match.isFavouriteRelevant ? (
          <Marker icon="star" label="Your match" />
        ) : null}
        {match.isAfricanWatchRelevant ? (
          <Marker icon="globe-outline" label="African Watch" gold />
        ) : null}
      </View>

      <MatchMeaning match={match} />
      <StatsPreview match={match} />

      <View style={styles.ctaRow}>
        <TouchableOpacity style={styles.primaryCta} onPress={onOpen}>
          <Text style={styles.primaryCtaText}>{match.primaryCta}</Text>
        </TouchableOpacity>
        {match.secondaryCta ? (
          <TouchableOpacity
            style={styles.secondaryCta}
            onPress={match.status === "FT" ? onShare : onOpen}
          >
            <Text style={styles.secondaryCtaText}>{match.secondaryCta}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

function MatchMeaning({ match }: { match: MatchCardData }) {
  const supporting =
    match.status === "UPCOMING"
      ? [
          match.keyPlayerToWatch
            ? `Key player: ${match.keyPlayerToWatch}`
            : undefined,
          match.tacticalQuestion,
        ]
      : match.status === "LIVE"
        ? [
            match.latestEvent ? `Latest: ${match.latestEvent}` : undefined,
            "What is happening right now, and what does it mean?",
          ]
        : match.status === "HT"
          ? [
              match.bestPlayer?.name
                ? `Best so far: ${match.bestPlayer.name}`
                : undefined,
              match.keyTurningPoint,
            ]
          : [
              match.bestPlayer?.name
                ? `Best player: ${match.bestPlayer.name}`
                : undefined,
              match.keyTurningPoint,
            ];

  return (
    <View style={styles.meaningBox}>
      <View style={styles.aiBadge}>
        <Ionicons name="sparkles" size={13} color={colors.amber} />
        <Text style={styles.aiBadgeText}>AI Insight</Text>
      </View>
      <Text style={styles.aiTag}>
        {match.aiTag ?? "FootyIQ intelligence is ready for this match."}
      </Text>
      {supporting.filter(Boolean).map((item) => (
        <Text key={item} style={styles.supportingNote}>
          {item}
        </Text>
      ))}
    </View>
  );
}

function StatsPreview({ match }: { match: MatchCardData }) {
  const stats = match.statsPreview;
  const rows = [
    stats?.xgHome != null && stats?.xgAway != null
      ? `xG ${stats.xgHome} / ${stats.xgAway}`
      : null,
    stats?.shotsHome != null && stats?.shotsAway != null
      ? `Shots ${stats.shotsHome} / ${stats.shotsAway}`
      : null,
    stats?.possessionHome != null && stats?.possessionAway != null
      ? `Possession ${stats.possessionHome}% / ${stats.possessionAway}%`
      : null,
  ].filter(Boolean);

  if (rows.length === 0) return null;

  return (
    <View style={styles.statsRow}>
      {rows.map((row) => (
        <Text key={row} style={styles.statPill}>
          {row}
        </Text>
      ))}
    </View>
  );
}

function TeamBlock({
  team,
  align = "left",
}: {
  team: MatchCardData["homeTeam"];
  align?: "left" | "right";
}) {
  return (
    <View
      style={[styles.teamBlock, align === "right" && styles.teamBlockRight]}
    >
      <View
        style={styles.logoFallback}
        accessibilityLabel={`${team.name} logo fallback`}
      >
        <Text style={styles.logoText}>
          {team.shortName?.slice(0, 3) ?? initials(team.name)}
        </Text>
      </View>
      <Text
        style={[styles.teamName, align === "right" && styles.teamNameRight]}
        numberOfLines={2}
      >
        {team.name}
      </Text>
    </View>
  );
}

function StatusBadge({
  status,
  label,
}: {
  status: MatchStatus;
  label: string;
}) {
  const danger = status === "POSTPONED" || status === "CANCELLED";
  const live = status === "LIVE" || status === "HT";
  return (
    <View
      style={[
        styles.statusBadge,
        live && styles.statusBadgeLive,
        danger && styles.statusBadgeDanger,
      ]}
    >
      <Text
        style={[
          styles.statusBadgeText,
          live && styles.statusBadgeTextLive,
          danger && styles.statusBadgeTextDanger,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

function Marker({
  icon,
  label,
  gold,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  gold?: boolean;
}) {
  return (
    <View style={[styles.marker, gold && styles.markerGold]}>
      <Ionicons
        name={icon}
        size={12}
        color={gold ? colors.amber : colors.green}
      />
      <Text style={[styles.markerText, gold && styles.markerTextGold]}>
        {label}
      </Text>
    </View>
  );
}

function EmptyMatchesState({
  data,
  activeTab,
}: {
  data: MatchesResponse | null;
  activeTab: MatchTab;
}) {
  const title =
    activeTab === "live"
      ? "No live matches right now"
      : "No matches available here";
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>
        Here are matches and insights worth watching next.
      </Text>
      <FallbackCard
        icon="football-outline"
        title="Ghana vs Nigeria preview"
        description="Midfield control, transition defending and Kudus movement are the key stories."
      />
      {data?.fallbackContent?.trendingComparison ? (
        <FallbackCard
          icon="swap-horizontal"
          title={data.fallbackContent.trendingComparison.title}
          description={data.fallbackContent.trendingComparison.description}
        />
      ) : null}
      {data?.fallbackContent?.dailyFact ? (
        <FallbackCard
          icon="bulb-outline"
          title={data.fallbackContent.dailyFact.title}
          description={data.fallbackContent.dailyFact.description}
          gold
        />
      ) : null}
      {data?.fallbackContent?.africanWatch ? (
        <FallbackCard
          icon="globe-outline"
          title={data.fallbackContent.africanWatch.title}
          description={data.fallbackContent.africanWatch.description}
        />
      ) : null}
    </View>
  );
}

function FallbackCard({
  icon,
  title,
  description,
  gold,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  gold?: boolean;
}) {
  return (
    <View style={styles.fallbackCard}>
      <View style={[styles.fallbackIcon, gold && styles.fallbackIconGold]}>
        <Ionicons
          name={icon}
          size={16}
          color={gold ? colors.amber : colors.green}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.fallbackTitle}>{title}</Text>
        <Text style={styles.fallbackDescription}>{description}</Text>
      </View>
    </View>
  );
}

function MatchesSkeleton() {
  return (
    <View>
      {[0, 1, 2].map((item) => (
        <View key={item} style={styles.skeletonCard}>
          <View style={[styles.skeletonLine, { width: "36%" }]} />
          <View style={[styles.skeletonLine, { width: "84%", height: 28 }]} />
          <View style={[styles.skeletonLine, { width: "68%" }]} />
          <View style={[styles.skeletonLine, { width: "92%", height: 46 }]} />
        </View>
      ))}
    </View>
  );
}

function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.iconButton}
      onPress={onPress}
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={18} color={colors.muted} />
    </TouchableOpacity>
  );
}

function scoreText(match: MatchCardData) {
  if (match.score?.home == null || match.score?.away == null) return "vs";
  return `${match.score.home} - ${match.score.away}`;
}

function kickoffText(match: MatchCardData) {
  if (match.status === "FT") return "Full Time";
  if (match.status === "HT") return "Half Time";
  if (match.status === "LIVE") return `${match.minute ?? 0}'`;
  if (match.status === "POSTPONED" || match.status === "CANCELLED")
    return match.status;
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(match.kickoffTime));
}

function statusLabel(status: MatchStatus, minute?: number | null) {
  if (status === "LIVE") return `${minute ?? 0}'`;
  if (status === "HT") return "HT";
  if (status === "FT") return "FT";
  if (status === "UPCOMING") return "Preview";
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function buildDateChoices(center: Date) {
  return [-2, -1, 0, 1, 2, 3, 4].map((offset) => addDays(center, offset));
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function friendlyDate(date: Date) {
  const today = new Date();
  if (isSameDay(date, today)) return "Today";
  if (isSameDay(date, addDays(today, 1))) return "Tomorrow";
  if (isSameDay(date, addDays(today, -1))) return "Yesterday";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function shortWeekday(date: Date) {
  return new Intl.DateTimeFormat("en", { weekday: "short" }).format(date);
}

function formatLastUpdated(value: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function initials(value: string) {
  return value
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 112,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  headerCopy: { flex: 1 },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 26,
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
    lineHeight: 19,
  },
  headerActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.control,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.card,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.text,
    paddingVertical: 2,
  },
  dateNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dateButton: {
    width: 36,
    height: 36,
    borderRadius: radius.control,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  datePill: {
    flex: 1,
    height: 36,
    borderRadius: radius.control,
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  datePillLabel: {
    fontFamily: fonts.bodySemibold,
    fontSize: 13,
    color: colors.green,
  },
  dateChoiceRow: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  dateChoice: {
    width: 58,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  dateChoiceActive: {
    borderColor: colors.greenBorder,
    backgroundColor: colors.greenSoft,
  },
  dateChoiceDay: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.muted,
  },
  dateChoiceDate: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.text,
    marginTop: 2,
  },
  dateChoiceTextActive: { color: colors.green },
  tabRow: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
  },
  tabActive: {
    backgroundColor: colors.greenSoft,
    borderColor: colors.greenBorder,
  },
  tabText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.muted,
  },
  tabTextActive: { color: colors.green },
  filterRow: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
  },
  filterChipActive: {
    backgroundColor: colors.greenSoft,
    borderColor: colors.greenBorder,
  },
  filterText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11.5,
    color: colors.muted,
  },
  filterTextActive: { color: colors.green },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.green,
  },
  metaText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.mutedDim,
  },
  errorBanner: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    backgroundColor: colors.amberSoft,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  errorTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
    marginBottom: 2,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
  },
  retryButton: {
    borderRadius: radius.control,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
  },
  retryText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.amber,
  },
  group: {
    marginBottom: spacing.xl,
  },
  groupTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.text,
    marginBottom: 3,
  },
  groupDescription: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.muted,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  matchCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  matchCardLive: {
    borderColor: colors.greenBorder,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  competition: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.text,
  },
  country: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.mutedDim,
    marginTop: 2,
  },
  statusCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  liveText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.green,
  },
  statusBadge: {
    borderRadius: radius.control,
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  statusBadgeLive: {
    backgroundColor: colors.greenSoft,
    borderColor: colors.greenBorder,
  },
  statusBadgeDanger: {
    backgroundColor: "rgba(239,68,68,0.12)",
    borderColor: "rgba(239,68,68,0.35)",
  },
  statusBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.muted,
  },
  statusBadgeTextLive: { color: colors.green },
  statusBadgeTextDanger: { color: colors.danger },
  bellButton: {
    width: 32,
    height: 32,
    borderRadius: radius.control,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.chipBg,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  teamBlock: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  teamBlockRight: {
    justifyContent: "flex-end",
  },
  logoFallback: {
    width: 34,
    height: 34,
    borderRadius: radius.control,
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    color: colors.muted,
  },
  teamName: {
    flex: 1,
    fontFamily: fonts.bodySemibold,
    fontSize: 13,
    color: colors.text,
    lineHeight: 17,
  },
  teamNameRight: {
    textAlign: "right",
  },
  scoreBlock: {
    minWidth: 74,
    alignItems: "center",
    paddingHorizontal: spacing.sm,
  },
  score: {
    fontFamily: fonts.bodyBold,
    fontSize: 21,
    color: colors.text,
  },
  kickoffText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.green,
    marginTop: 3,
  },
  markerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  marker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: radius.control,
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  markerGold: {
    backgroundColor: colors.amberSoft,
    borderColor: colors.amberBorder,
  },
  markerText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 10.5,
    color: colors.green,
  },
  markerTextGold: { color: colors.amber },
  meaningBox: {
    borderRadius: radius.card,
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  aiBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  aiBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.amber,
  },
  aiTag: {
    fontFamily: fonts.bodySemibold,
    fontSize: 13,
    color: colors.text,
    lineHeight: 19,
  },
  supportingNote: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statPill: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.muted,
    backgroundColor: colors.chipBg,
    borderRadius: radius.control,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  ctaRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  primaryCta: {
    flex: 1,
    borderRadius: radius.control,
    backgroundColor: colors.green,
    paddingVertical: 11,
    alignItems: "center",
  },
  primaryCtaText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.bg,
  },
  secondaryCta: {
    flex: 1,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.chipBg,
    paddingVertical: 11,
    alignItems: "center",
  },
  secondaryCtaText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.muted,
  },
  emptyState: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.lg,
  },
  emptyTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.text,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
    lineHeight: 19,
    marginBottom: spacing.lg,
  },
  fallbackCard: {
    flexDirection: "row",
    gap: spacing.md,
    backgroundColor: colors.cardElevated,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  fallbackIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.control,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  fallbackIconGold: {
    backgroundColor: colors.amberSoft,
  },
  fallbackTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
    marginBottom: 3,
  },
  fallbackDescription: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
  },
  skeletonCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  skeletonLine: {
    height: 13,
    borderRadius: radius.control,
    backgroundColor: colors.cardBorder,
    marginBottom: spacing.md,
  },
});

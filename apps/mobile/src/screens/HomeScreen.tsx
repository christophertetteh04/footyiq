import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Share,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { colors, radius, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { Screen } from "../components/Layout";
import { Chip } from "../components/Chip";
import type { RootNav } from "../navigation/types";
import { useAuth } from "../auth/AuthContext";
import { useHomeFeed } from "../hooks/useHomeFeed";
import type {
  HomeAfricanWatchItem,
  HomeAiInsight,
  HomeComparison,
  HomeFact,
  HomeMatchCard,
  HomeRecommendation,
} from "../api/types";

export function HomeScreen() {
  const navigation = useNavigation<RootNav>();
  const { user } = useAuth();
  const { feed, loading, refreshing, source, error, reload } = useHomeFeed();
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const initial =
    (user?.displayName || user?.email || "?")[0]?.toUpperCase() ?? "?";
  const hasQuietFeed =
    !loading &&
    feed &&
    feed.todayMatches.length === 0 &&
    feed.aiInsights.length === 0;

  const toggleSaved = (id: string) => {
    setSavedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const shareText = async (title: string, message: string) => {
    await Share.share({ title, message: `${title}\n\n${message}` });
  };

  const openMatch = (matchId?: string) => {
    if (matchId) navigation.navigate("MatchInsight", { matchId });
  };

  const cacheLabel = useMemo(() => {
    if (source === "cache") return "Cached feed";
    if (source === "fallback") return "Quiet-day feed";
    return "Live ranked feed";
  }, [source]);

  if (loading && !feed) {
    return (
      <Screen>
        <ScrollView contentContainerStyle={styles.content}>
          <HeaderSkeleton />
          <SkeletonCard height={168} />
          <SkeletonRow />
          <SkeletonCard height={112} />
          <SkeletonCard height={112} />
        </ScrollView>
      </Screen>
    );
  }

  if (!feed) return null;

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
          <View style={styles.headerText}>
            <Text style={styles.greeting}>{feed.greeting}</Text>
            <Text style={styles.subtitle}>{feed.subtitle}</Text>
          </View>
          <View style={styles.headerActions}>
            <IconButton icon="search" />
            <IconButton icon="notifications-outline" live />
            <TouchableOpacity
              style={styles.avatar}
              onPress={() => navigation.navigate("Profile")}
            >
              <Text style={styles.avatarText}>{initial}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {error ? (
          <View style={styles.offlineBanner}>
            <Ionicons
              name="cloud-offline-outline"
              size={15}
              color={colors.amber}
            />
            <Text style={styles.offlineText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.feedMetaRow}>
          <View style={styles.liveDot} />
          <Text style={styles.feedMeta}>{cacheLabel}</Text>
          <Text style={styles.feedMeta}>
            Personalized for Ghana, Arsenal and African football
          </Text>
        </View>

        {hasQuietFeed ? (
          <View style={styles.quietCard}>
            <Text style={styles.quietTitle}>No major matches right now</Text>
            <Text style={styles.quietText}>
              But your football intelligence feed is ready.
            </Text>
          </View>
        ) : null}

        <HeroCard
          card={feed.heroCard}
          onPress={() => openMatch(feed.heroCard.matchId)}
        />

        <SectionTitle title="Today's Big Matches" action="Ranked" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalContent}
        >
          {feed.todayMatches.map((match) => (
            <TodayMatchCard
              key={match.id}
              match={match}
              onPress={() => openMatch(match.matchId)}
            />
          ))}
        </ScrollView>

        <SectionTitle title="AI Match Insights" action="Explain why" />
        {feed.aiInsights.map((insight) => (
          <InsightCard
            key={insight.id}
            insight={insight}
            saved={savedIds.has(insight.id)}
            onSave={() => toggleSaved(insight.id)}
            onShare={() => shareText(insight.title, insight.explanation)}
            onPress={() => openMatch(insight.matchId)}
          />
        ))}

        <SectionTitle title="Trending Comparisons" action="Player IQ" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalContent}
        >
          {feed.trendingComparisons.map((comparison) => (
            <ComparisonCard key={comparison.id} comparison={comparison} />
          ))}
        </ScrollView>

        <SectionTitle title="Debate of the Day" action="Verdict first" />
        <View style={styles.debateCard}>
          <Chip tone="amber">Debate</Chip>
          <Text style={styles.debateQuestion}>
            {feed.debateOfTheDay.question}
          </Text>
          <Text style={styles.cardBody}>{feed.debateOfTheDay.preview}</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>
                {feed.debateOfTheDay.primaryCtaLabel}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>
                {feed.debateOfTheDay.secondaryCtaLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <SectionTitle title="Football Facts" action="Saveable" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalContent}
        >
          {feed.dailyFacts.map((fact) => (
            <FactCard
              key={fact.id}
              fact={fact}
              saved={savedIds.has(fact.id)}
              onSave={() => toggleSaved(fact.id)}
              onShare={() => shareText(fact.title, fact.explanation)}
            />
          ))}
        </ScrollView>

        <SectionTitle title="African Player Watch" action="Form radar" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalContent}
        >
          {feed.africanWatch.map((item) => (
            <AfricanWatchCard key={item.id} item={item} />
          ))}
        </ScrollView>

        <SectionTitle title="Saved / Recommended Insights" action="For you" />
        {feed.savedRecommendations.map((recommendation) => (
          <RecommendationCard
            key={recommendation.id}
            recommendation={recommendation}
          />
        ))}
      </ScrollView>
    </Screen>
  );
}

function IconButton({
  icon,
  live,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  live?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.iconButton}>
      <Ionicons name={icon} size={17} color={colors.muted} />
      {live ? <View style={styles.iconLiveDot} /> : null}
    </TouchableOpacity>
  );
}

function HeroCard({
  card,
  onPress,
}: {
  card: { type: string; title: string; description: string; ctaLabel: string };
  onPress: () => void;
}) {
  const isLive = card.type === "live_match";
  return (
    <View style={styles.heroCard}>
      <View style={styles.heroTopRow}>
        <Chip tone={isLive ? "slate" : "amber"}>
          {isLive ? "Live Intelligence" : "AI Breakdown Ready"}
        </Chip>
        {isLive ? (
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveBadgeText}>Live</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.heroTitle}>{card.title}</Text>
      <Text style={styles.heroDescription}>{card.description}</Text>
      <TouchableOpacity style={styles.heroButton} onPress={onPress}>
        <Text style={styles.heroButtonText}>{card.ctaLabel}</Text>
        <Ionicons name="arrow-forward" size={15} color={colors.bg} />
      </TouchableOpacity>
    </View>
  );
}

function TodayMatchCard({
  match,
  onPress,
}: {
  match: HomeMatchCard;
  onPress: () => void;
}) {
  const isLive = match.status.toLowerCase().includes("live");
  return (
    <View style={styles.matchCard}>
      <View style={styles.matchTop}>
        <Text style={styles.cardKicker}>{match.competition}</Text>
        {isLive ? <View style={styles.liveDot} /> : null}
      </View>
      <Text style={styles.matchTeams}>
        {match.teamA} <Text style={styles.mutedText}>vs</Text> {match.teamB}
      </Text>
      <Text style={styles.matchTime}>{match.kickoffOrScore}</Text>
      <Text style={styles.insightTag}>{match.insightTag}</Text>
      <TouchableOpacity style={styles.smallButton} onPress={onPress}>
        <Text style={styles.smallButtonText}>{match.ctaLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

function InsightCard({
  insight,
  saved,
  onSave,
  onShare,
  onPress,
}: {
  insight: HomeAiInsight;
  saved: boolean;
  onSave: () => void;
  onShare: () => void;
  onPress: () => void;
}) {
  return (
    <View style={styles.insightCard}>
      <View style={styles.cardActionRow}>
        <Chip tone="slate">{insight.label}</Chip>
        <View style={styles.iconActionRow}>
          <TouchableOpacity onPress={onSave}>
            <Ionicons
              name={saved ? "bookmark" : "bookmark-outline"}
              size={18}
              color={saved ? colors.green : colors.muted}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={onShare}>
            <Ionicons name="share-outline" size={18} color={colors.muted} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.cardTitle}>{insight.title}</Text>
      <Text style={styles.cardBody}>{insight.explanation}</Text>
      <View style={styles.tagRow}>
        {insight.tags.slice(0, 3).map((tag) => (
          <Text key={tag} style={styles.inlineTag}>
            {tag}
          </Text>
        ))}
      </View>
      <TouchableOpacity style={styles.textButton} onPress={onPress}>
        <Text style={styles.textButtonText}>{insight.ctaLabel}</Text>
        <Ionicons name="chevron-forward" size={14} color={colors.green} />
      </TouchableOpacity>
    </View>
  );
}

function ComparisonCard({ comparison }: { comparison: HomeComparison }) {
  return (
    <View style={styles.comparisonCard}>
      <View style={styles.comparisonPlayers}>
        <PlayerBubble
          initials={comparison.playerA.initials}
          name={comparison.playerA.name}
          tone="green"
        />
        <Text style={styles.vsText}>VS</Text>
        <PlayerBubble
          initials={comparison.playerB.initials}
          name={comparison.playerB.name}
          tone="amber"
        />
      </View>
      <Text style={styles.comparisonTopic}>{comparison.topic}</Text>
      <Text style={styles.cardBody}>{comparison.verdictPreview}</Text>
      <TouchableOpacity style={styles.smallButton}>
        <Text style={styles.smallButtonText}>{comparison.ctaLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

function PlayerBubble({
  initials,
  name,
  tone,
}: {
  initials: string;
  name: string;
  tone: "green" | "amber";
}) {
  const color = tone === "green" ? colors.green : colors.amber;
  const bg = tone === "green" ? colors.greenSoft : colors.amberSoft;
  const border = tone === "green" ? colors.greenBorder : colors.amberBorder;
  return (
    <View style={styles.playerBlock}>
      <View
        style={[
          styles.playerAvatar,
          { backgroundColor: bg, borderColor: border },
        ]}
      >
        <Text style={[styles.playerInitials, { color }]}>{initials}</Text>
      </View>
      <Text style={styles.playerName}>{name}</Text>
    </View>
  );
}

function FactCard({
  fact,
  saved,
  onSave,
  onShare,
}: {
  fact: HomeFact;
  saved: boolean;
  onSave: () => void;
  onShare: () => void;
}) {
  return (
    <View style={styles.factCard}>
      <View style={styles.cardActionRow}>
        <Chip tone="amber">{fact.category}</Chip>
        <View style={styles.iconActionRow}>
          <TouchableOpacity onPress={onSave}>
            <Ionicons
              name={saved ? "bookmark" : "bookmark-outline"}
              size={17}
              color={saved ? colors.amber : colors.muted}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={onShare}>
            <Ionicons name="share-outline" size={17} color={colors.muted} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.factTitle}>{fact.title}</Text>
      <Text style={styles.cardBody}>{fact.explanation}</Text>
      <TouchableOpacity style={styles.textButton}>
        <Text style={styles.goldTextButtonText}>{fact.ctaLabel}</Text>
        <Ionicons name="chevron-forward" size={14} color={colors.amber} />
      </TouchableOpacity>
    </View>
  );
}

function AfricanWatchCard({ item }: { item: HomeAfricanWatchItem }) {
  return (
    <View style={styles.africanCard}>
      <View style={styles.africanTop}>
        <View style={styles.africanAvatar}>
          <Text style={styles.africanInitial}>{item.playerName[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{item.playerName}</Text>
          <Text style={styles.playerMeta}>
            {item.club} - {item.country}
          </Text>
        </View>
      </View>
      <Text style={styles.cardBody}>{item.summary}</Text>
      <View style={styles.formRow}>
        <Chip tone="slate">{item.formTag}</Chip>
        <TouchableOpacity>
          <Text style={styles.textButtonText}>{item.ctaLabel}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function RecommendationCard({
  recommendation,
}: {
  recommendation: HomeRecommendation;
}) {
  return (
    <View style={styles.recommendationCard}>
      <View style={styles.recommendationIcon}>
        <Ionicons name="sparkles" size={16} color={colors.green} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{recommendation.title}</Text>
        <Text style={styles.recommendationText}>
          {recommendation.description}
        </Text>
      </View>
      <TouchableOpacity style={styles.recommendationButton}>
        <Text style={styles.recommendationButtonText}>
          {recommendation.ctaLabel}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function SectionTitle({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

function HeaderSkeleton() {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <View style={[styles.skeletonLine, { width: "46%" }]} />
        <View style={[styles.skeletonLine, { width: "72%", height: 22 }]} />
      </View>
      <View style={styles.skeletonAvatar} />
    </View>
  );
}

function SkeletonRow() {
  return (
    <View style={styles.skeletonRow}>
      <SkeletonCard height={140} width={220} />
      <SkeletonCard height={140} width={220} />
    </View>
  );
}

function SkeletonCard({ height, width }: { height: number; width?: number }) {
  return (
    <View style={[styles.skeletonCard, { height, width: width ?? "100%" }]}>
      <View style={[styles.skeletonLine, { width: "35%" }]} />
      <View style={[styles.skeletonLine, { width: "70%", height: 18 }]} />
      <View style={[styles.skeletonLine, { width: "88%" }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 112,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  headerText: { flex: 1 },
  greeting: {
    fontFamily: fonts.bodyBold,
    fontSize: 22,
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: radius.control,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  iconLiveDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.green,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radius.control,
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.green,
  },
  offlineBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    marginBottom: spacing.md,
  },
  offlineText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
  },
  feedMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  feedMeta: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.mutedDim,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.green,
  },
  quietCard: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  quietTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.text,
    marginBottom: 4,
  },
  quietText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
  },
  heroCard: {
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  liveBadgeText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.green,
  },
  heroTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 22,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  heroDescription: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.muted,
    marginBottom: spacing.lg,
  },
  heroButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.green,
    borderRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  heroButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.bg,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 17,
    color: colors.text,
  },
  sectionAction: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.green,
  },
  horizontalContent: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  matchCard: {
    width: 228,
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  matchTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  cardKicker: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.mutedDim,
  },
  matchTeams: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  mutedText: { color: colors.mutedDim },
  matchTime: {
    fontFamily: fonts.bodySemibold,
    fontSize: 13,
    color: colors.green,
    marginBottom: spacing.md,
  },
  insightTag: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.muted,
    marginBottom: spacing.md,
  },
  smallButton: {
    alignSelf: "flex-start",
    backgroundColor: colors.greenSoft,
    borderColor: colors.greenBorder,
    borderWidth: 1,
    borderRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
  },
  smallButtonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.green,
  },
  insightCard: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardActionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  iconActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  cardTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  cardBody: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  inlineTag: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.muted,
    backgroundColor: colors.chipBg,
    borderRadius: radius.control,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  textButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    alignSelf: "flex-start",
    marginTop: spacing.sm,
  },
  textButtonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.green,
  },
  goldTextButtonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.amber,
  },
  comparisonCard: {
    width: 236,
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  comparisonPlayers: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  playerBlock: {
    alignItems: "center",
    width: 72,
  },
  playerAvatar: {
    width: 46,
    height: 46,
    borderRadius: radius.avatar,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  playerInitials: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  playerName: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.text,
  },
  vsText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.mutedDim,
  },
  comparisonTopic: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  debateCard: {
    backgroundColor: colors.cardElevated,
    borderColor: colors.amberBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  debateQuestion: {
    fontFamily: fonts.bodyBold,
    fontSize: 19,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  buttonRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: colors.green,
    borderRadius: radius.control,
    paddingVertical: 11,
    alignItems: "center",
  },
  primaryButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.bg,
  },
  secondaryButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.control,
    paddingVertical: 11,
    alignItems: "center",
    backgroundColor: colors.chipBg,
  },
  secondaryButtonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.muted,
  },
  factCard: {
    width: 236,
    backgroundColor: colors.card,
    borderColor: colors.amberBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  factTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.text,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  africanCard: {
    width: 260,
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  africanTop: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
    marginBottom: spacing.md,
  },
  africanAvatar: {
    width: 42,
    height: 42,
    borderRadius: radius.avatar,
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  africanInitial: {
    fontFamily: fonts.bodyBold,
    color: colors.green,
    fontSize: 16,
  },
  playerMeta: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedDim,
  },
  formRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
  recommendationCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  recommendationIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.control,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  recommendationText: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  recommendationButton: {
    borderRadius: radius.control,
    backgroundColor: colors.chipBg,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  recommendationButtonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.green,
  },
  skeletonRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  skeletonCard: {
    borderRadius: radius.card,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.lg,
    marginBottom: spacing.md,
    justifyContent: "space-between",
  },
  skeletonLine: {
    height: 12,
    borderRadius: radius.control,
    backgroundColor: colors.cardBorder,
    marginBottom: spacing.sm,
  },
  skeletonAvatar: {
    width: 36,
    height: 36,
    borderRadius: radius.control,
    backgroundColor: colors.cardBorder,
  },
});

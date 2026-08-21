import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Share,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { Screen } from "../components/Layout";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import {
  CategoryWinner,
  ComparisonScope,
  ComparisonStat,
  ComparisonType,
  PlayerComparisonResult,
  PlayerSearchResult,
  StyleDnaMetric,
  TrendingComparison,
} from "../types/comparisons";

const COMPARISON_TYPES: {
  key: ComparisonType;
  title: string;
  subtitle: string;
  enabled: boolean;
}[] = [
  {
    key: "player_vs_player",
    title: "Player vs Player",
    subtitle: "Stats, style, role fit and verdict",
    enabled: true,
  },
  {
    key: "team_vs_team",
    title: "Team vs Team",
    subtitle: "Form, tactics, H2H and weak points",
    enabled: false,
  },
  {
    key: "manager_vs_manager",
    title: "Manager vs Manager",
    subtitle: "Style, flexibility and big-game record",
    enabled: false,
  },
  {
    key: "season_vs_season",
    title: "Season vs Season",
    subtitle: "Historic output in context",
    enabled: false,
  },
  {
    key: "current_form_vs_prime",
    title: "Current Form vs Prime",
    subtitle: "What changed and what remains",
    enabled: false,
  },
  {
    key: "african_watch",
    title: "African Watch Comparison",
    subtitle: "African players and legacy debates",
    enabled: true,
  },
];

const CONTEXT_OPTIONS: { key: ComparisonScope; label: string }[] = [
  { key: "current_season", label: "Current season" },
  { key: "last_5_matches", label: "Last 5 matches" },
  { key: "career", label: "Career" },
  { key: "same_role", label: "Same role" },
  { key: "attacking_impact", label: "Attacking impact" },
  { key: "creativity", label: "Creativity" },
  { key: "defensive_work", label: "Defensive work" },
  { key: "big_game_impact", label: "Big-game impact" },
  { key: "international_performance", label: "International" },
  { key: "fantasy_value", label: "Fantasy value" },
  { key: "custom", label: "Custom question" },
];

const LOADING_STAGES = [
  "Fetching player profiles...",
  "Checking current form...",
  "Comparing key stats...",
  "Reading playing style...",
  "Adding tactical context...",
  "Preparing final verdict...",
];

const FALLBACK_PLAYERS: PlayerSearchResult[] = [
  {
    id: "kudus_id",
    name: "Mohammed Kudus",
    club: "West Ham",
    country: "Ghana",
    position: "RW/AM",
    age: 26,
    styleTag: "Ball carrier",
    formTag: "Explosive",
    initials: "MK",
  },
  {
    id: "saka_id",
    name: "Bukayo Saka",
    club: "Arsenal",
    country: "England",
    position: "RW",
    age: 24,
    styleTag: "Consistent creator",
    formTag: "Reliable",
    initials: "BS",
  },
  {
    id: "osimhen_id",
    name: "Victor Osimhen",
    club: "Galatasaray",
    country: "Nigeria",
    position: "ST",
    age: 27,
    styleTag: "Box threat",
    formTag: "Elite threat",
    initials: "VO",
  },
  {
    id: "partey_id",
    name: "Thomas Partey",
    club: "Arsenal",
    country: "Ghana",
    position: "DM/CM",
    age: 33,
    styleTag: "Press-resistant controller",
    formTag: "Context player",
    initials: "TP",
  },
];

const FALLBACK_TRENDING: TrendingComparison[] = [
  {
    id: "kudus_id_saka_id",
    playerA: FALLBACK_PLAYERS[0],
    playerB: FALLBACK_PLAYERS[1],
    context: "Right-wing impact this season",
    preview:
      "Saka leads in consistency. Kudus leads in ball-carrying and unpredictability.",
    ctaLabel: "Compare Now",
  },
];

export function CompareScreen() {
  const { token } = useAuth();
  const [selectedComparisonType, setSelectedComparisonType] =
    useState<ComparisonType>("player_vs_player");
  const [playerA, setPlayerA] = useState<PlayerSearchResult | null>(null);
  const [playerB, setPlayerB] = useState<PlayerSearchResult | null>(null);
  const [searchQueryA, setSearchQueryA] = useState("");
  const [searchQueryB, setSearchQueryB] = useState("");
  const [searchResultsA, setSearchResultsA] = useState<PlayerSearchResult[]>(
    [],
  );
  const [searchResultsB, setSearchResultsB] = useState<PlayerSearchResult[]>(
    [],
  );
  const [scope, setScope] = useState<ComparisonScope>("current_season");
  const [customQuestion, setCustomQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [comparisonResult, setComparisonResult] =
    useState<PlayerComparisonResult | null>(null);
  const [savedState, setSavedState] = useState(false);
  const [trendingComparisons, setTrendingComparisons] =
    useState<TrendingComparison[]>(FALLBACK_TRENDING);
  const [recentComparisons, setRecentComparisons] = useState<
    PlayerComparisonResult[]
  >([]);

  const canGenerate =
    Boolean(playerA && playerB) &&
    (scope !== "custom" || customQuestion.trim().length > 0);
  const contextText =
    scope === "custom"
      ? customQuestion.trim()
      : (CONTEXT_OPTIONS.find((item) => item.key === scope)?.label ??
        "Current season");

  useEffect(() => {
    api
      .get<TrendingComparison[]>("/comparisons/trending", token)
      .then(setTrendingComparisons)
      .catch(() => setTrendingComparisons(FALLBACK_TRENDING));
  }, [token]);

  useEffect(() => {
    searchPlayers(searchQueryA, setSearchResultsA);
  }, [searchQueryA]);

  useEffect(() => {
    searchPlayers(searchQueryB, setSearchResultsB);
  }, [searchQueryB]);

  async function searchPlayers(
    query: string,
    setResults: (players: PlayerSearchResult[]) => void,
  ) {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(FALLBACK_PLAYERS);
      return;
    }

    try {
      const results = await api.get<PlayerSearchResult[]>(
        `/players/search?q=${encodeURIComponent(trimmed)}`,
        token,
      );
      setResults(results);
    } catch {
      setResults(
        FALLBACK_PLAYERS.filter((player) =>
          `${player.name} ${player.club} ${player.country} ${player.position}`
            .toLowerCase()
            .includes(trimmed.toLowerCase()),
        ),
      );
    }
  }

  async function generateComparison(
    override?: Pick<TrendingComparison, "playerA" | "playerB" | "context">,
  ) {
    const nextPlayerA = override?.playerA ?? playerA;
    const nextPlayerB = override?.playerB ?? playerB;
    const nextContext = override?.context ?? contextText;
    if (!nextPlayerA || !nextPlayerB) return;

    setPlayerA(nextPlayerA);
    setPlayerB(nextPlayerB);
    setError(null);
    setLoading(true);
    setComparisonResult(null);

    for (const stage of LOADING_STAGES) {
      setLoadingStage(stage);
      await delay(320);
    }

    try {
      const result = await api.post<PlayerComparisonResult>(
        "/comparisons/player",
        {
          playerAId: nextPlayerA.id,
          playerBId: nextPlayerB.id,
          context: nextContext,
          scope,
        },
        token,
      );
      setComparisonResult(result);
      setRecentComparisons((current) => [result, ...current].slice(0, 4));
      setSavedState(false);
    } catch {
      setError("Comparison data is limited. Showing a style-based comparison.");
      const fallback = buildFallbackResult(
        nextPlayerA,
        nextPlayerB,
        nextContext,
        scope,
      );
      setComparisonResult(fallback);
      setRecentComparisons((current) => [fallback, ...current].slice(0, 4));
    } finally {
      setLoading(false);
      setLoadingStage("");
    }
  }

  async function saveComparison() {
    if (!comparisonResult) return;
    setSavedState(true);
    await api
      .post(`/comparisons/${comparisonResult.id}/save`, undefined, token)
      .catch(() => undefined);
  }

  async function shareComparison() {
    if (!comparisonResult) return;
    await Share.share({
      title: comparisonResult.title,
      message: `${comparisonResult.title}\n${comparisonResult.context}\n\n${comparisonResult.shareSummary}\n\nFootyIQ - Understand football beyond the scoreline`,
    });
  }

  if (loading) {
    return (
      <Screen>
        <ScrollView contentContainerStyle={styles.content}>
          <Header />
          <View style={styles.loadingCard}>
            <Ionicons name="sparkles" size={24} color={colors.green} />
            <Text style={styles.loadingTitle}>Generating comparison</Text>
            <Text style={styles.loadingStage}>{loadingStage}</Text>
            {LOADING_STAGES.map((stage) => (
              <View key={stage} style={styles.loadingRow}>
                <View
                  style={[
                    styles.loadingDot,
                    stage === loadingStage && styles.loadingDotActive,
                  ]}
                />
                <Text style={styles.loadingStep}>{stage}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </Screen>
    );
  }

  if (comparisonResult) {
    return (
      <ComparisonResultView
        result={comparisonResult}
        saved={savedState}
        error={error}
        onBack={() => setComparisonResult(null)}
        onSave={saveComparison}
        onShare={shareComparison}
      />
    );
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Header />

        <SectionTitle
          title="What do you want to compare?"
          subtitle="Player vs Player is ready now. Other modes are visible for the roadmap."
        />
        <View style={styles.typeGrid}>
          {COMPARISON_TYPES.map((item) => {
            const active = selectedComparisonType === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.typeCard,
                  active && styles.typeCardActive,
                  !item.enabled && styles.typeCardDisabled,
                ]}
                onPress={() =>
                  item.enabled && setSelectedComparisonType(item.key)
                }
                accessibilityLabel={`${item.title} comparison type`}
              >
                <View style={styles.typeIcon}>
                  <Ionicons
                    name={
                      item.key === "african_watch"
                        ? "globe-outline"
                        : item.key === "player_vs_player"
                          ? "person"
                          : "analytics-outline"
                    }
                    size={17}
                    color={active ? colors.green : colors.muted}
                  />
                </View>
                <Text style={styles.typeTitle}>{item.title}</Text>
                <Text style={styles.typeSubtitle}>{item.subtitle}</Text>
                {!item.enabled ? (
                  <Text style={styles.comingSoon}>Coming soon</Text>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>

        <SectionTitle
          title="Trending Comparisons"
          subtitle="Tap and explore immediately."
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalRow}
        >
          {trendingComparisons.map((item) => (
            <TrendingCard
              key={item.id}
              item={item}
              onPress={() => generateComparison(item)}
            />
          ))}
        </ScrollView>

        <SectionTitle
          title="Choose two players"
          subtitle="Compare their stats, style, role, context and final verdict."
        />
        <PlayerSearchBox
          label="Player A"
          value={searchQueryA}
          selected={playerA}
          results={searchResultsA}
          onChangeText={setSearchQueryA}
          onSelect={(player) => {
            setPlayerA(player);
            setSearchQueryA(player.name);
          }}
        />
        <PlayerSearchBox
          label="Player B"
          value={searchQueryB}
          selected={playerB}
          results={searchResultsB}
          onChangeText={setSearchQueryB}
          onSelect={(player) => {
            setPlayerB(player);
            setSearchQueryB(player.name);
          }}
        />

        <SectionTitle title="Compare by" />
        <View style={styles.contextGrid}>
          {CONTEXT_OPTIONS.map((item) => {
            const active = scope === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[styles.contextChip, active && styles.contextChipActive]}
                onPress={() => setScope(item.key)}
              >
                <Text
                  style={[
                    styles.contextChipText,
                    active && styles.contextChipTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {scope === "custom" ? (
          <TextInput
            style={styles.customInput}
            placeholder="Example: Compare Kudus and Saka for right-wing impact this season."
            placeholderTextColor={colors.mutedDim}
            value={customQuestion}
            onChangeText={setCustomQuestion}
            multiline
          />
        ) : null}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[
            styles.generateButton,
            !canGenerate && styles.generateButtonDisabled,
          ]}
          onPress={() => generateComparison()}
          disabled={!canGenerate}
        >
          <Text style={styles.generateButtonText}>Generate Comparison</Text>
          <Ionicons name="arrow-forward" size={16} color={colors.bg} />
        </TouchableOpacity>

        {recentComparisons.length > 0 ? (
          <>
            <SectionTitle title="Recent Comparisons" />
            {recentComparisons.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.recentCard}
                onPress={() => setComparisonResult(item)}
              >
                <Text style={styles.recentTitle}>{item.title}</Text>
                <Text style={styles.recentText}>{item.shareSummary}</Text>
              </TouchableOpacity>
            ))}
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function Header() {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>Compare</Text>
        <Text style={styles.subtitle}>
          Settle football debates with data and context.
        </Text>
      </View>
      <View style={styles.headerActions}>
        <IconButton icon="search" label="Search comparisons" />
        <IconButton icon="bookmark-outline" label="Saved comparisons" />
        <IconButton icon="time-outline" label="Recent comparisons" />
      </View>
    </View>
  );
}

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

function IconButton({
  icon,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
}) {
  return (
    <TouchableOpacity style={styles.iconButton} accessibilityLabel={label}>
      <Ionicons name={icon} size={17} color={colors.muted} />
    </TouchableOpacity>
  );
}

function TrendingCard({
  item,
  onPress,
}: {
  item: TrendingComparison;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.trendingCard} onPress={onPress}>
      <View style={styles.trendingPlayers}>
        <PlayerAvatar player={item.playerA} tone="green" />
        <Text style={styles.vsText}>VS</Text>
        <PlayerAvatar player={item.playerB} tone="gold" />
      </View>
      <Text style={styles.trendingTitle}>
        {shortName(item.playerA.name)} vs {shortName(item.playerB.name)}
      </Text>
      <Text style={styles.trendingContext}>{item.context}</Text>
      <Text style={styles.trendingPreview}>{item.preview}</Text>
      <View style={styles.smallButton}>
        <Text style={styles.smallButtonText}>{item.ctaLabel}</Text>
      </View>
    </TouchableOpacity>
  );
}

function PlayerSearchBox({
  label,
  value,
  selected,
  results,
  onChangeText,
  onSelect,
}: {
  label: string;
  value: string;
  selected: PlayerSearchResult | null;
  results: PlayerSearchResult[];
  onChangeText: (value: string) => void;
  onSelect: (player: PlayerSearchResult) => void;
}) {
  return (
    <View style={styles.searchPanel}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.searchInputRow}>
        <Ionicons name="search" size={16} color={colors.mutedDim} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search player, club or country"
          placeholderTextColor={colors.mutedDim}
          value={value}
          onChangeText={onChangeText}
          autoCapitalize="none"
        />
      </View>
      {selected ? <SelectedPlayerCard player={selected} /> : null}
      {value.length > 0 && !selected ? (
        <View style={styles.resultsList}>
          {results.map((player) => (
            <TouchableOpacity
              key={player.id}
              style={styles.playerResult}
              onPress={() => onSelect(player)}
            >
              <PlayerAvatar player={player} tone="green" />
              <View style={{ flex: 1 }}>
                <Text style={styles.playerResultName}>{player.name}</Text>
                <Text style={styles.playerResultMeta}>
                  {player.club} - {player.country} - {player.position}
                </Text>
                <Text style={styles.playerResultTag}>{player.styleTag}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function SelectedPlayerCard({ player }: { player: PlayerSearchResult }) {
  return (
    <View style={styles.selectedPlayer}>
      <PlayerAvatar player={player} tone="green" />
      <View style={{ flex: 1 }}>
        <Text style={styles.selectedPlayerName}>{player.name}</Text>
        <Text style={styles.selectedPlayerMeta}>
          {player.club} - {player.country} - {player.position}
        </Text>
      </View>
      <Text style={styles.formTag}>{player.formTag}</Text>
    </View>
  );
}

function ComparisonResultView({
  result,
  saved,
  error,
  onBack,
  onSave,
  onShare,
}: {
  result: PlayerComparisonResult;
  saved: boolean;
  error: string | null;
  onBack: () => void;
  onSave: () => void;
  onShare: () => void;
}) {
  const playerA = result.players.playerA;
  const playerB = result.players.playerB;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={18} color={colors.text} />
          <Text style={styles.backButtonText}>Compare</Text>
        </TouchableOpacity>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.resultHeader}>
          <PlayerHeader player={playerA} tone="green" />
          <View style={styles.resultVsBadge}>
            <Text style={styles.resultVsText}>VS</Text>
          </View>
          <PlayerHeader player={playerB} tone="gold" />
        </View>
        <Text style={styles.resultTitle}>{result.title}</Text>
        <Text style={styles.resultContext}>{result.context}</Text>
        <Text style={styles.dataLine}>
          {result.dataUsed.period} - Updated{" "}
          {formatTime(result.dataUsed.lastUpdated)}
        </Text>

        <InfoCard title="Quick Verdict" accent="green">
          <Text style={styles.bigVerdict}>{result.quickVerdict}</Text>
          <CategoryWinnerChips winners={result.categoryWinners} />
        </InfoCard>

        <RoleFitCard result={result} />
        <StatsComparisonBars result={result} />
        <StyleDnaSection result={result} />
        <StrengthWeaknessCard
          title="Strengths"
          playerA={playerA}
          playerB={playerB}
          aItems={result.strengths.playerA}
          bItems={result.strengths.playerB}
        />
        <StrengthWeaknessCard
          title="Weaknesses"
          playerA={playerA}
          playerB={playerB}
          aItems={result.weaknesses.playerA}
          bItems={result.weaknesses.playerB}
        />
        <InfoCard title="Context Explanation">
          <Text style={styles.cardText}>{result.contextExplanation}</Text>
        </InfoCard>
        <InfoCard title="Final Verdict" accent="gold">
          <Text style={styles.bigVerdict}>{result.finalVerdict}</Text>
        </InfoCard>
        <ReliabilityNote result={result} />
        <SharePreview result={result} />

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.primaryAction} onPress={onSave}>
            <Text style={styles.primaryActionText}>
              {saved ? "Saved" : "Save Comparison"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryAction} onPress={onShare}>
            <Text style={styles.secondaryActionText}>Share Comparison</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.debateButton}>
          <Ionicons name="chatbubbles-outline" size={16} color={colors.green} />
          <Text style={styles.debateButtonText}>
            Debate This: Is {shortName(playerA.name)} better than{" "}
            {shortName(playerB.name)}?
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}

function PlayerHeader({
  player,
  tone,
}: {
  player: PlayerSearchResult;
  tone: "green" | "gold";
}) {
  return (
    <View style={styles.playerHeader}>
      <PlayerAvatar player={player} tone={tone} large />
      <Text style={styles.playerHeaderName}>{player.name}</Text>
      <Text style={styles.playerHeaderMeta}>
        {player.club} - {player.position}
      </Text>
    </View>
  );
}

function InfoCard({
  title,
  children,
  accent,
}: {
  title: string;
  children: React.ReactNode;
  accent?: "green" | "gold";
}) {
  return (
    <View
      style={[
        styles.infoCard,
        accent === "green" && styles.infoCardGreen,
        accent === "gold" && styles.infoCardGold,
      ]}
    >
      <Text style={styles.infoCardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function CategoryWinnerChips({ winners }: { winners: CategoryWinner[] }) {
  return (
    <View style={styles.winnerChipRow}>
      {winners.map((winner) => {
        const tie = winner.winner === "Tie";
        const close = winner.confidence === "medium";
        return (
          <View
            key={winner.category}
            style={[
              styles.winnerChip,
              close && styles.winnerChipGold,
              tie && styles.winnerChipMuted,
            ]}
          >
            <Text
              style={[
                styles.winnerChipText,
                close && styles.winnerChipTextGold,
                tie && styles.winnerChipTextMuted,
              ]}
            >
              {winner.category}: {winner.winner}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function RoleFitCard({ result }: { result: PlayerComparisonResult }) {
  return (
    <InfoCard title="Best Use Case / Role Fit">
      <RoleFitColumn
        title={`Choose ${shortName(result.players.playerA.name)} if:`}
        text={result.bestUseCase.playerA}
        tone="green"
      />
      <RoleFitColumn
        title={`Choose ${shortName(result.players.playerB.name)} if:`}
        text={result.bestUseCase.playerB}
        tone="gold"
      />
    </InfoCard>
  );
}

function RoleFitColumn({
  title,
  text,
  tone,
}: {
  title: string;
  text: string;
  tone: "green" | "gold";
}) {
  return (
    <View style={styles.roleFitColumn}>
      <Text style={[styles.roleFitTitle, tone === "gold" && styles.goldText]}>
        {title}
      </Text>
      <Text style={styles.cardText}>{text}</Text>
    </View>
  );
}

function StatsComparisonBars({ result }: { result: PlayerComparisonResult }) {
  return (
    <InfoCard title="Key Stats Comparison">
      {result.stats.map((stat) => (
        <StatBar
          key={stat.metric}
          stat={stat}
          playerA={shortName(result.players.playerA.name)}
          playerB={shortName(result.players.playerB.name)}
        />
      ))}
    </InfoCard>
  );
}

function StatBar({
  stat,
  playerA,
  playerB,
}: {
  stat: ComparisonStat;
  playerA: string;
  playerB: string;
}) {
  const a = Number(stat.playerAValue) || 0;
  const b = Number(stat.playerBValue) || 0;
  const max = Math.max(a, b, 1);
  return (
    <View style={styles.statBarBlock}>
      <Text style={styles.statMetric}>{stat.metric}</Text>
      <View style={styles.statValues}>
        <Text style={styles.statName}>
          {playerA}: {stat.playerAValue}
        </Text>
        <Text style={styles.statName}>
          {playerB}: {stat.playerBValue}
        </Text>
      </View>
      <View style={styles.dualBar}>
        <View style={[styles.dualBarFillA, { flex: a / max }]} />
        <View style={[styles.dualBarFillB, { flex: b / max }]} />
      </View>
    </View>
  );
}

function StyleDnaSection({ result }: { result: PlayerComparisonResult }) {
  return (
    <InfoCard title="Style DNA">
      <Text style={styles.cardText}>
        Player type matters. These bars explain how they win football actions,
        not just how many actions they recorded.
      </Text>
      <StyleDnaCard
        title={result.players.playerA.name}
        metrics={result.styleDna.playerA}
        tone="green"
      />
      <StyleDnaCard
        title={result.players.playerB.name}
        metrics={result.styleDna.playerB}
        tone="gold"
      />
    </InfoCard>
  );
}

function StyleDnaCard({
  title,
  metrics,
  tone,
}: {
  title: string;
  metrics: StyleDnaMetric[];
  tone: "green" | "gold";
}) {
  const color = tone === "green" ? colors.green : colors.amber;
  return (
    <View style={styles.styleDnaCard}>
      <Text style={[styles.styleDnaTitle, { color }]}>{title}</Text>
      {metrics.slice(0, 8).map((metric) => (
        <View key={metric.label} style={styles.dnaRow}>
          <Text style={styles.dnaLabel}>{metric.label}</Text>
          <View style={styles.dnaTrack}>
            <View
              style={[
                styles.dnaFill,
                { width: `${metric.score}%`, backgroundColor: color },
              ]}
            />
          </View>
          <Text style={styles.dnaScore}>{metric.score}</Text>
        </View>
      ))}
    </View>
  );
}

function StrengthWeaknessCard({
  title,
  playerA,
  playerB,
  aItems,
  bItems,
}: {
  title: string;
  playerA: PlayerSearchResult;
  playerB: PlayerSearchResult;
  aItems: string[];
  bItems: string[];
}) {
  return (
    <InfoCard title={title}>
      <BulletColumn title={playerA.name} items={aItems} tone="green" />
      <BulletColumn title={playerB.name} items={bItems} tone="gold" />
    </InfoCard>
  );
}

function BulletColumn({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "green" | "gold";
}) {
  const color = tone === "green" ? colors.green : colors.amber;
  return (
    <View style={styles.bulletColumn}>
      <Text style={[styles.bulletColumnTitle, { color }]}>{title}</Text>
      {items.map((item) => (
        <View key={item} style={styles.bulletRow}>
          <View style={[styles.bulletDot, { backgroundColor: color }]} />
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function ReliabilityNote({ result }: { result: PlayerComparisonResult }) {
  return (
    <InfoCard title="Data Reliability">
      <Text style={styles.cardText}>Data used: {result.dataUsed.period}</Text>
      <Text style={styles.cardText}>
        Confidence: {result.dataUsed.confidence}
      </Text>
      <Text style={styles.cardText}>
        Note: {result.dataUsed.missingDataNote ?? "No major gaps reported."}
      </Text>
    </InfoCard>
  );
}

function SharePreview({ result }: { result: PlayerComparisonResult }) {
  return (
    <View style={styles.sharePreview}>
      <Text style={styles.shareBrand}>FootyIQ</Text>
      <Text style={styles.shareTitle}>{result.title}</Text>
      <Text style={styles.shareContext}>{result.context}</Text>
      <Text style={styles.shareSummary}>{result.shareSummary}</Text>
      <Text style={styles.shareFooter}>
        Understand football beyond the scoreline
      </Text>
    </View>
  );
}

function PlayerAvatar({
  player,
  tone,
  large,
}: {
  player: PlayerSearchResult;
  tone: "green" | "gold";
  large?: boolean;
}) {
  const color = tone === "green" ? colors.green : colors.amber;
  const backgroundColor =
    tone === "green" ? colors.greenSoft : colors.amberSoft;
  const borderColor =
    tone === "green" ? colors.greenBorder : colors.amberBorder;
  return (
    <View
      style={[
        styles.avatar,
        large && styles.avatarLarge,
        { backgroundColor, borderColor },
      ]}
      accessibilityLabel={`${player.name} initials avatar`}
    >
      <Text
        style={[styles.avatarText, large && styles.avatarTextLarge, { color }]}
      >
        {player.initials ?? initials(player.name)}
      </Text>
    </View>
  );
}

function buildFallbackResult(
  playerA: PlayerSearchResult,
  playerB: PlayerSearchResult,
  context: string,
  scope: ComparisonScope,
): PlayerComparisonResult {
  const aShort = shortName(playerA.name);
  const bShort = shortName(playerB.name);
  return {
    id: `${playerA.id}_${playerB.id}`,
    title: `${playerA.name} vs ${playerB.name}`,
    context,
    scope,
    players: { playerA, playerB },
    quickVerdict: `${bShort} looks safer for repeatable output. ${aShort} offers more chaos value and individual progression.`,
    categoryWinners: [
      { category: "Output", winner: bShort, confidence: "medium" },
      { category: "Dribbling", winner: aShort, confidence: "medium_high" },
      { category: "Consistency", winner: bShort, confidence: "medium" },
      { category: "Versatility", winner: aShort, confidence: "medium" },
    ],
    stats: [
      { metric: "Goals", playerAValue: 7, playerBValue: 12, winner: "playerB" },
      {
        metric: "Assists",
        playerAValue: 5,
        playerBValue: 9,
        winner: "playerB",
      },
      {
        metric: "Successful dribbles",
        playerAValue: 68,
        playerBValue: 54,
        winner: "playerA",
      },
    ],
    styleDna: {
      playerA: [
        { label: "Dribbling", score: 88 },
        { label: "Ball carrying", score: 91 },
        { label: "Consistency", score: 74 },
      ],
      playerB: [
        { label: "Creativity", score: 88 },
        { label: "Decision-making", score: 88 },
        { label: "Consistency", score: 91 },
      ],
    },
    strengths: {
      playerA: ["Powerful ball carrier", "Direct and unpredictable"],
      playerB: ["Consistent output", "Strong decision-making"],
    },
    weaknesses: {
      playerA: ["Can be inconsistent", "End product can fluctuate"],
      playerB: ["Can be double-marked", "Heavy workload can affect sharpness"],
    },
    bestUseCase: {
      playerA: `Choose ${aShort} if your team needs ball carrying and unpredictability.`,
      playerB: `Choose ${bShort} if your team needs consistency and structured output.`,
    },
    contextExplanation:
      "This is a style-based comparison because reliable live data is limited. Treat it as a football argument guide, not a complete statistical verdict.",
    finalVerdict: `${bShort} has the safer all-round case. ${aShort} has a strong case if the role needs power, carrying and chaos creation.`,
    shareSummary: `${bShort} leads in reliability. ${aShort} leads in ball-carrying.`,
    dataUsed: {
      period: "Style-based sample",
      lastUpdated: new Date().toISOString(),
      confidence: "medium",
      missingDataNote: "Comparison data is limited.",
    },
  };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shortName(name: string) {
  return name.split(" ").at(-1) ?? name;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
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
    marginBottom: spacing.xl,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 26,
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
  sectionHeader: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 17,
    color: colors.text,
  },
  sectionSubtitle: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.muted,
    lineHeight: 18,
    marginTop: 3,
  },
  typeGrid: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  typeCard: {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  typeCardActive: {
    borderColor: colors.greenBorder,
    backgroundColor: colors.greenSoft,
  },
  typeCardDisabled: {
    opacity: 0.58,
  },
  typeIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.control,
    backgroundColor: colors.chipBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  typeTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  typeSubtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
  },
  comingSoon: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.amber,
    marginTop: spacing.sm,
  },
  horizontalRow: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  trendingCard: {
    width: 242,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  trendingPlayers: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  vsText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.mutedDim,
  },
  trendingTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.text,
    marginBottom: 4,
  },
  trendingContext: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.green,
    marginBottom: spacing.sm,
  },
  trendingPreview: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.muted,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  smallButton: {
    alignSelf: "flex-start",
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    borderRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  smallButtonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.green,
  },
  searchPanel: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  searchInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.cardElevated,
    borderRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.text,
    paddingVertical: 2,
  },
  selectedPlayer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.greenSoft,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    padding: spacing.md,
  },
  selectedPlayerName: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
  },
  selectedPlayerMeta: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 2,
  },
  formTag: {
    fontFamily: fonts.bodySemibold,
    fontSize: 10.5,
    color: colors.green,
  },
  resultsList: {
    gap: spacing.sm,
  },
  playerResult: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  playerResultName: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
  },
  playerResultMeta: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 2,
  },
  playerResultTag: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.amber,
    marginTop: 3,
  },
  contextGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  contextChip: {
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
  },
  contextChipActive: {
    borderColor: colors.greenBorder,
    backgroundColor: colors.greenSoft,
  },
  contextChipText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.muted,
  },
  contextChipTextActive: {
    color: colors.green,
  },
  customInput: {
    minHeight: 86,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorBox: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    backgroundColor: colors.amberSoft,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.green,
    borderRadius: radius.control,
    paddingVertical: 14,
    marginBottom: spacing.xl,
  },
  generateButtonDisabled: {
    opacity: 0.45,
  },
  generateButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.bg,
  },
  recentCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  recentTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
    marginBottom: 4,
  },
  recentText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
  },
  loadingCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    padding: spacing.lg,
  },
  loadingTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.text,
    marginTop: spacing.md,
  },
  loadingStage: {
    fontFamily: fonts.bodySemibold,
    fontSize: 13,
    color: colors.green,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.cardBorder,
  },
  loadingDotActive: {
    backgroundColor: colors.green,
  },
  loadingStep: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.muted,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    alignSelf: "flex-start",
    marginBottom: spacing.lg,
  },
  backButtonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 13,
    color: colors.text,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  playerHeader: {
    flex: 1,
    alignItems: "center",
  },
  playerHeaderName: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.sm,
  },
  playerHeaderMeta: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.muted,
    textAlign: "center",
    marginTop: 2,
  },
  resultVsBadge: {
    width: 46,
    height: 46,
    borderRadius: radius.avatar,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  resultVsText: {
    fontFamily: fonts.bodyBold,
    color: colors.muted,
    fontSize: 12,
  },
  resultTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 20,
    color: colors.text,
    textAlign: "center",
    marginBottom: 4,
  },
  resultContext: {
    fontFamily: fonts.bodySemibold,
    fontSize: 13,
    color: colors.green,
    textAlign: "center",
  },
  dataLine: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    color: colors.mutedDim,
    textAlign: "center",
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  infoCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  infoCardGreen: {
    borderColor: colors.greenBorder,
  },
  infoCardGold: {
    borderColor: colors.amberBorder,
  },
  infoCardTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.text,
    marginBottom: spacing.md,
  },
  bigVerdict: {
    fontFamily: fonts.bodySemibold,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.text,
  },
  cardText: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.muted,
  },
  winnerChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  winnerChip: {
    borderRadius: radius.control,
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  winnerChipGold: {
    backgroundColor: colors.amberSoft,
    borderColor: colors.amberBorder,
  },
  winnerChipMuted: {
    backgroundColor: colors.chipBg,
    borderColor: colors.cardBorder,
  },
  winnerChipText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.green,
  },
  winnerChipTextGold: {
    color: colors.amber,
  },
  winnerChipTextMuted: {
    color: colors.muted,
  },
  roleFitColumn: {
    backgroundColor: colors.cardElevated,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  roleFitTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.green,
    marginBottom: 5,
  },
  goldText: {
    color: colors.amber,
  },
  statBarBlock: {
    marginBottom: spacing.md,
  },
  statMetric: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.text,
    marginBottom: 6,
  },
  statValues: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: 6,
  },
  statName: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.muted,
  },
  dualBar: {
    flexDirection: "row",
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.chipBg,
    overflow: "hidden",
  },
  dualBarFillA: {
    backgroundColor: colors.green,
  },
  dualBarFillB: {
    backgroundColor: colors.amber,
  },
  styleDnaCard: {
    backgroundColor: colors.cardElevated,
    borderRadius: radius.card,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  styleDnaTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    marginBottom: spacing.md,
  },
  dnaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  dnaLabel: {
    width: 104,
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.muted,
  },
  dnaTrack: {
    flex: 1,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.chipBg,
    overflow: "hidden",
  },
  dnaFill: {
    height: "100%",
    borderRadius: radius.pill,
  },
  dnaScore: {
    width: 28,
    textAlign: "right",
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.text,
  },
  bulletColumn: {
    backgroundColor: colors.cardElevated,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  bulletColumnTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  bulletRow: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "flex-start",
    marginBottom: spacing.sm,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    marginTop: 6,
  },
  bulletText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.muted,
  },
  sharePreview: {
    backgroundColor: colors.cardElevated,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  shareBrand: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.green,
    marginBottom: spacing.md,
  },
  shareTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.text,
  },
  shareContext: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.amber,
    marginTop: 4,
    marginBottom: spacing.md,
  },
  shareSummary: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  shareFooter: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.mutedDim,
    marginTop: spacing.md,
  },
  actionRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  primaryAction: {
    flex: 1,
    backgroundColor: colors.green,
    borderRadius: radius.control,
    paddingVertical: 12,
    alignItems: "center",
  },
  primaryActionText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.bg,
  },
  secondaryAction: {
    flex: 1,
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.control,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryActionText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.muted,
  },
  debateButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    borderRadius: radius.control,
    padding: spacing.md,
  },
  debateButtonText: {
    flex: 1,
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.green,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: radius.avatar,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLarge: {
    width: 58,
    height: 58,
  },
  avatarText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  avatarTextLarge: {
    fontSize: 15,
  },
});

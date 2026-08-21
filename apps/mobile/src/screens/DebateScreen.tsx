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
import { useNavigation } from "@react-navigation/native";
import { colors, radius, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { Screen } from "../components/Layout";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import {
  DebateAnswer,
  DebateCard,
  DebateCategory,
  RelatedAction,
} from "../types/debates";

const CATEGORIES: { key: DebateCategory; label: string }[] = [
  { key: "trending", label: "Trending" },
  { key: "players", label: "Players" },
  { key: "tactics", label: "Tactics" },
  { key: "african_football", label: "African Football" },
  { key: "ghana_football", label: "Ghana Football" },
  { key: "goat_debates", label: "GOAT Debates" },
];

const PLACEHOLDERS = [
  "Is Kudus better than Saka?",
  "Why do teams lose with more possession?",
  "Is Haaland complete or just a finisher?",
  "Who is Africa's best player right now?",
  "Should Ghana build around Kudus?",
  "Was Drogba better than Eto'o?",
  "Is possession overrated?",
];

const LOADING_STAGES = [
  "Understanding the question...",
  "Checking football context...",
  "Reviewing stats...",
  "Building both sides of the argument...",
  "Adding tactical context...",
  "Preparing final verdict...",
];

const FALLBACK_DEBATES: DebateCard[] = [
  {
    id: "kudus-underrated",
    question: "Is Kudus underrated?",
    category: "african_football",
    preview:
      "Kudus has elite ball-carrying qualities, but consistency and role context make the debate more interesting.",
    tags: ["African Football", "Kudus"],
    isTrending: true,
    isAfricanRelevant: true,
  },
  {
    id: "possession-overrated",
    question: "Why do teams lose despite having more possession?",
    category: "tactics",
    preview:
      "Possession can be harmless if it does not create chance quality or stop counterattacks.",
    tags: ["Tactics", "Possession"],
    isTrending: true,
  },
  {
    id: "ghana-build-kudus",
    question: "Should Ghana build around Kudus?",
    category: "ghana_football",
    preview:
      "Ghana need Kudus' creativity, but the tactical structure around him matters.",
    tags: ["Ghana", "Black Stars"],
    isAfricanRelevant: true,
  },
  {
    id: "drogba-etoo",
    question: "Was Drogba better than Eto'o?",
    category: "goat_debates",
    preview:
      "Peak influence, trophies, African legacy and big-game impact all shape the verdict.",
    tags: ["GOAT", "Africa"],
    isAfricanRelevant: true,
  },
];

export function DebateScreen() {
  const navigation = useNavigation<any>();
  const { token } = useAuth();
  const [debateQuestion, setDebateQuestion] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<DebateCategory>("trending");
  const [trendingDebates, setTrendingDebates] =
    useState<DebateCard[]>(FALLBACK_DEBATES);
  const [recentDebates, setRecentDebates] = useState<DebateAnswer[]>([]);
  const [savedDebates, setSavedDebates] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [offlineState, setOfflineState] = useState(false);
  const [generatedDebate, setGeneratedDebate] = useState<DebateAnswer | null>(
    null,
  );

  const placeholder = PLACEHOLDERS[debateQuestion.length % PLACEHOLDERS.length];
  const canGenerate = debateQuestion.trim().length >= 6;

  const filteredDebates = useMemo(() => {
    if (selectedCategory === "trending") return trendingDebates;
    return trendingDebates.filter((item) => item.category === selectedCategory);
  }, [selectedCategory, trendingDebates]);

  useEffect(() => {
    api
      .get<DebateCard[]>("/debates/trending", token)
      .then((items) => {
        setTrendingDebates(items.length ? items : FALLBACK_DEBATES);
        setOfflineState(false);
      })
      .catch(() => {
        setTrendingDebates(FALLBACK_DEBATES);
        setOfflineState(true);
      });
  }, [token]);

  async function generateDebate(question = debateQuestion) {
    const cleanQuestion = question.trim();
    if (cleanQuestion.length < 6) return;

    setDebateQuestion(cleanQuestion);
    setError(null);
    setLoading(true);

    for (const stage of LOADING_STAGES) {
      setLoadingStage(stage);
      await delay(300);
    }

    try {
      const answer = await api.post<DebateAnswer>(
        "/debates",
        {
          question: cleanQuestion,
          context: {
            scope: "current_season",
            preferredTone: "balanced",
            includeAfricanPerspective: true,
            userFavouriteTeams: ["Ghana Black Stars", "Arsenal"],
            userFavouritePlayers: ["Mohammed Kudus", "Bukayo Saka"],
          },
        },
        token,
      );
      setGeneratedDebate(answer);
      setRecentDebates((current) => [answer, ...current].slice(0, 5));
    } catch {
      const fallback = buildFallbackAnswer(cleanQuestion);
      setError(
        "Couldn’t generate the full debate answer. Showing a style-based verdict.",
      );
      setGeneratedDebate(fallback);
      setRecentDebates((current) => [fallback, ...current].slice(0, 5));
    } finally {
      setLoading(false);
      setLoadingStage("");
    }
  }

  async function saveDebate(answer: DebateAnswer) {
    setSavedDebates((current) => new Set(current).add(answer.id));
    await api
      .post(`/debates/${answer.id}/save`, undefined, token)
      .catch(() => undefined);
  }

  async function shareDebate(answer: DebateAnswer) {
    await Share.share({
      title: answer.question,
      message: `${answer.question}\n\n${answer.shareSummary}\n\nFootyIQ - Understand football beyond the scoreline`,
    });
  }

  function handleRelatedAction(action: RelatedAction) {
    if (action.target === "african_watch") navigation.navigate("Africa");
    if (action.target === "comparison") navigation.navigate("Compare");
  }

  if (loading) {
    return (
      <Screen>
        <ScrollView contentContainerStyle={styles.content}>
          <Header />
          <DebateLoadingState stage={loadingStage} />
        </ScrollView>
      </Screen>
    );
  }

  if (generatedDebate) {
    return (
      <DebateAnswerScreen
        answer={generatedDebate}
        error={error}
        saved={savedDebates.has(generatedDebate.id)}
        onBack={() => setGeneratedDebate(null)}
        onSave={() => saveDebate(generatedDebate)}
        onShare={() => shareDebate(generatedDebate)}
        onRelatedAction={handleRelatedAction}
        onFollowUp={(question) => generateDebate(question)}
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
        {offlineState ? (
          <View style={styles.offlineBanner}>
            <Ionicons
              name="cloud-offline-outline"
              size={16}
              color={colors.amber}
            />
            <Text style={styles.offlineText}>
              You’re offline. Showing saved and evergreen football debates.
            </Text>
          </View>
        ) : null}
        <DebateInputCard
          value={debateQuestion}
          onChange={setDebateQuestion}
          onSubmit={() => generateDebate()}
          placeholder={placeholder}
          disabled={!canGenerate}
        />
        <DebateCategoryChips
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />
        <DebateSection
          title={
            selectedCategory === "trending"
              ? "Trending Debates"
              : (CATEGORIES.find((item) => item.key === selectedCategory)
                  ?.label ?? "Debates")
          }
          debates={filteredDebates}
          emptyTitle="No trending debates right now"
          onPress={(question) => generateDebate(question)}
        />
        <DebateSection
          title="African Football Debates"
          debates={trendingDebates.filter((item) => item.isAfricanRelevant)}
          onPress={(question) => generateDebate(question)}
        />
        <DebateSection
          title="Tactical Debates"
          debates={trendingDebates.filter(
            (item) => item.category === "tactics",
          )}
          onPress={(question) => generateDebate(question)}
        />
        <DebateSection
          title="Ghana Football Debates"
          debates={trendingDebates.filter(
            (item) => item.category === "ghana_football",
          )}
          onPress={(question) => generateDebate(question)}
        />
        {recentDebates.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Debates</Text>
            {recentDebates.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.recentCard}
                onPress={() => setGeneratedDebate(item)}
              >
                <Text style={styles.recentQuestion}>{item.question}</Text>
                <Text style={styles.recentSummary}>{item.shareSummary}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function Header() {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>Debate</Text>
        <Text style={styles.subtitle}>
          Settle football arguments with data and context.
        </Text>
      </View>
      <View style={styles.headerActions}>
        <IconButton icon="bookmark-outline" label="Saved debates" />
        <IconButton icon="time-outline" label="Debate history" />
        <IconButton icon="search" label="Search debates" />
      </View>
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

function DebateInputCard({
  value,
  onChange,
  onSubmit,
  placeholder,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  disabled: boolean;
}) {
  return (
    <View style={styles.inputCard}>
      <Text style={styles.inputLabel}>Ask a football debate</Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedDim}
        value={value}
        onChangeText={onChange}
        multiline
        accessibilityLabel="Ask a football debate"
        onSubmitEditing={onSubmit}
      />
      <TouchableOpacity
        style={[
          styles.generateButton,
          disabled && styles.generateButtonDisabled,
        ]}
        onPress={onSubmit}
        disabled={disabled}
      >
        <Text style={styles.generateButtonText}>Generate Verdict</Text>
        <Ionicons name="arrow-forward" size={16} color={colors.bg} />
      </TouchableOpacity>
    </View>
  );
}

function DebateCategoryChips({
  selectedCategory,
  onSelect,
}: {
  selectedCategory: DebateCategory;
  onSelect: (category: DebateCategory) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categoryRow}
    >
      {CATEGORIES.map((category) => {
        const active = selectedCategory === category.key;
        return (
          <TouchableOpacity
            key={category.key}
            style={[styles.categoryChip, active && styles.categoryChipActive]}
            onPress={() => onSelect(category.key)}
          >
            <Text
              style={[styles.categoryText, active && styles.categoryTextActive]}
            >
              {category.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

function DebateSection({
  title,
  debates,
  emptyTitle,
  onPress,
}: {
  title: string;
  debates: DebateCard[];
  emptyTitle?: string;
  onPress: (question: string) => void;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {debates.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>
            {emptyTitle ?? "No debates here yet"}
          </Text>
          <Text style={styles.emptyText}>
            Here are smart football debates to explore.
          </Text>
        </View>
      ) : (
        debates.map((debate) => (
          <TrendingDebateCard
            key={debate.id}
            debate={debate}
            onPress={() => onPress(debate.question)}
          />
        ))
      )}
    </View>
  );
}

function TrendingDebateCard({
  debate,
  onPress,
}: {
  debate: DebateCard;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.debateCard} onPress={onPress}>
      <View style={styles.debateTopRow}>
        <Text style={styles.debateTag}>{categoryLabel(debate.category)}</Text>
        {debate.isAfricanRelevant ? (
          <Text style={styles.africanTag}>African-aware</Text>
        ) : null}
      </View>
      <Text style={styles.debateQuestion}>{debate.question}</Text>
      <Text style={styles.debatePreview}>{debate.preview}</Text>
      <View style={styles.tagRow}>
        {debate.tags?.map((tag) => (
          <Text key={tag} style={styles.inlineTag}>
            {tag}
          </Text>
        ))}
      </View>
      <View style={styles.smallButton}>
        <Text style={styles.smallButtonText}>View Verdict</Text>
      </View>
    </TouchableOpacity>
  );
}

function DebateLoadingState({ stage }: { stage: string }) {
  return (
    <View style={styles.loadingCard}>
      <Ionicons name="sparkles" size={24} color={colors.green} />
      <Text style={styles.loadingTitle}>Building a balanced verdict</Text>
      <Text style={styles.loadingStage}>{stage}</Text>
      {LOADING_STAGES.map((item) => (
        <View key={item} style={styles.loadingRow}>
          <View
            style={[
              styles.loadingDot,
              item === stage && styles.loadingDotActive,
            ]}
          />
          <Text style={styles.loadingStep}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function DebateAnswerScreen({
  answer,
  error,
  saved,
  onBack,
  onSave,
  onShare,
  onRelatedAction,
  onFollowUp,
}: {
  answer: DebateAnswer;
  error: string | null;
  saved: boolean;
  onBack: () => void;
  onSave: () => void;
  onShare: () => void;
  onRelatedAction: (action: RelatedAction) => void;
  onFollowUp: (question: string) => void;
}) {
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={18} color={colors.text} />
          <Text style={styles.backButtonText}>Debate</Text>
        </TouchableOpacity>
        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
        <View style={styles.questionCard}>
          <Text style={styles.questionLabel}>User question</Text>
          <Text style={styles.answerQuestion}>{answer.question}</Text>
        </View>
        <AnswerCard
          title="Verdict First"
          text={answer.verdictFirst}
          accent="green"
        />
        <AnswerCard title="Quick Summary" text={answer.quickSummary} />
        <AnswerCard title="Stats Case" text={answer.statsCase} />
        <AnswerCard title="Eye-Test Case" text={answer.eyeTestCase} />
        <AnswerCard title="Context Case" text={answer.contextCase} />
        <AnswerCard
          title="Counterargument"
          text={answer.counterargument}
          accent="gold"
        />
        <AnswerCard
          title="Final Verdict"
          text={answer.finalVerdict}
          accent="green"
        />
        <ShareableSummaryCard answer={answer} />
        <ReliabilityNote answer={answer} />
        <RelatedActions
          actions={answer.relatedActions}
          onPress={onRelatedAction}
        />
        <FollowUpSuggestions
          suggestions={answer.followUpSuggestions}
          onPress={onFollowUp}
        />
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.primaryAction} onPress={onSave}>
            <Text style={styles.primaryActionText}>
              {saved ? "Saved" : "Save Debate"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryAction} onPress={onShare}>
            <Text style={styles.secondaryActionText}>Share Debate</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Screen>
  );
}

function AnswerCard({
  title,
  text,
  accent,
}: {
  title: string;
  text: string;
  accent?: "green" | "gold";
}) {
  return (
    <View
      style={[
        styles.answerCard,
        accent === "green" && styles.answerCardGreen,
        accent === "gold" && styles.answerCardGold,
      ]}
    >
      <Text style={styles.answerCardTitle}>{title}</Text>
      <Text style={styles.answerText}>{text}</Text>
    </View>
  );
}

function ShareableSummaryCard({ answer }: { answer: DebateAnswer }) {
  return (
    <View style={styles.shareCard}>
      <Text style={styles.shareBrand}>FootyIQ</Text>
      <Text style={styles.shareQuestion}>{answer.question}</Text>
      <Text style={styles.shareVerdict}>{answer.shareSummary}</Text>
      <Text style={styles.shareFooter}>
        Understand football beyond the scoreline
      </Text>
    </View>
  );
}

function ReliabilityNote({ answer }: { answer: DebateAnswer }) {
  return (
    <AnswerCard
      title="Reliability Note"
      text={`Data used: ${answer.dataUsed.period}\nLast updated: ${formatTime(
        answer.dataUsed.lastUpdated,
      )}\nConfidence: ${answer.dataUsed.confidence}\nNote: ${
        answer.dataUsed.missingDataNote ?? "No major data gaps reported."
      }`}
    />
  );
}

function RelatedActions({
  actions,
  onPress,
}: {
  actions: RelatedAction[];
  onPress: (action: RelatedAction) => void;
}) {
  return (
    <View style={styles.answerCard}>
      <Text style={styles.answerCardTitle}>Related Actions</Text>
      <View style={styles.relatedGrid}>
        {actions.map((action) => (
          <TouchableOpacity
            key={action.label}
            style={styles.relatedButton}
            onPress={() => onPress(action)}
          >
            <Text style={styles.relatedButtonText}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function FollowUpSuggestions({
  suggestions,
  onPress,
}: {
  suggestions: string[];
  onPress: (question: string) => void;
}) {
  return (
    <View style={styles.answerCard}>
      <Text style={styles.answerCardTitle}>Follow-Up Suggestions</Text>
      {suggestions.map((suggestion) => (
        <TouchableOpacity
          key={suggestion}
          style={styles.followUpRow}
          onPress={() => onPress(suggestion)}
        >
          <Text style={styles.followUpText}>{suggestion}</Text>
          <Ionicons name="arrow-forward" size={14} color={colors.green} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

function buildFallbackAnswer(question: string): DebateAnswer {
  return {
    id: `fallback_${Date.now()}`,
    question,
    category: "tactical_debate",
    verdictFirst:
      "Data is limited for this debate, but the football answer should still focus on role, context and evidence rather than fan-war language.",
    quickSummary:
      "FootyIQ can still give a style-based explanation when detailed numbers are unavailable.",
    statsCase:
      "Exact numbers are limited, so treat this as a context-first answer instead of a complete statistical verdict.",
    eyeTestCase:
      "Use the eye-test responsibly: look at movement, decision-making, pressure, technical quality and game influence.",
    contextCase:
      "Team quality, tactical role, league level, minutes and responsibility can change the meaning of every comparison.",
    counterargument:
      "The counterargument is that without reliable data, any confident verdict should be softened.",
    finalVerdict:
      "Use this as a smart football argument starter, then revisit when stronger data is available.",
    shareSummary:
      "Limited data: judge the debate through role, context, style and available evidence.",
    relatedActions: [
      { label: "View Related Facts", target: "facts" },
      { label: "Ask Another Debate", target: "facts" },
    ],
    followUpSuggestions: [
      "Explain possession vs control",
      "What makes a player world class?",
      "Why are low blocks difficult?",
    ],
    dataUsed: {
      period: "Style-based answer",
      lastUpdated: new Date().toISOString(),
      confidence: "medium",
      missingDataNote: "Reliable detailed data was not available.",
    },
  };
}

function categoryLabel(category: DebateCategory) {
  return category
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
  offlineBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  offlineText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
  },
  inputCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  input: {
    minHeight: 92,
    backgroundColor: colors.cardElevated,
    borderRadius: radius.control,
    padding: spacing.md,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.green,
    borderRadius: radius.control,
    paddingVertical: 13,
  },
  generateButtonDisabled: {
    opacity: 0.45,
  },
  generateButtonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.bg,
  },
  categoryRow: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  categoryChip: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
  },
  categoryChipActive: {
    backgroundColor: colors.greenSoft,
    borderColor: colors.greenBorder,
  },
  categoryText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.muted,
  },
  categoryTextActive: {
    color: colors.green,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 17,
    color: colors.text,
    marginBottom: spacing.md,
  },
  debateCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  debateTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  debateTag: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.green,
  },
  africanTag: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.amber,
  },
  debateQuestion: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  debatePreview: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.muted,
    lineHeight: 18,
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
    fontSize: 10.5,
    color: colors.muted,
    backgroundColor: colors.chipBg,
    borderRadius: radius.control,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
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
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.lg,
  },
  emptyTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
  },
  recentCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  recentQuestion: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.text,
    marginBottom: 4,
  },
  recentSummary: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
  },
  loadingCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    borderRadius: radius.card,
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
  errorCard: {
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
  },
  questionCard: {
    backgroundColor: colors.cardElevated,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  questionLabel: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.green,
    marginBottom: spacing.sm,
  },
  answerQuestion: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.text,
    lineHeight: 24,
  },
  answerCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  answerCardGreen: {
    borderColor: colors.greenBorder,
  },
  answerCardGold: {
    borderColor: colors.amberBorder,
  },
  answerCardTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  answerText: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    color: colors.muted,
    lineHeight: 20,
  },
  shareCard: {
    backgroundColor: colors.cardElevated,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  shareBrand: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.green,
    marginBottom: spacing.md,
  },
  shareQuestion: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  shareVerdict: {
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
  relatedGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  relatedButton: {
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    borderRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
  },
  relatedButtonText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.green,
  },
  followUpRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  followUpText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.muted,
  },
  actionRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  primaryAction: {
    flex: 1,
    backgroundColor: colors.green,
    borderRadius: radius.control,
    paddingVertical: 13,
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
    paddingVertical: 13,
    alignItems: "center",
  },
  secondaryActionText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.muted,
  },
});

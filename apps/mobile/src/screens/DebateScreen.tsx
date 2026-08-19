import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { colors, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { TopBar, Card, SectionLabel } from "../components/Layout";

const TRENDING = [
  "Is Kudus underrated?",
  "Who is better: Saka or Foden?",
  "Why do teams lose with more possession?",
];

export function DebateScreen() {
  const [open, setOpen] = useState(false);

  return (
    <View style={{ flex: 1 }}>
      <TopBar title="Debate Room" />
      <ScrollView contentContainerStyle={styles.content}>
        {!open ? (
          <>
            <View style={styles.askBox}>
              <Text style={styles.askPlaceholder}>Ask a football question…</Text>
            </View>
            <SectionLabel>Trending debates</SectionLabel>
            {TRENDING.map((q) => (
              <TouchableOpacity key={q} style={styles.questionRow} onPress={() => setOpen(true)}>
                <Text style={styles.questionText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <>
            <Text style={styles.askedQuestion}>"Is Kudus better than Saka?"</Text>
            <Card label="Verdict First">
              <Text style={styles.answerText}>
                Saka currently has the stronger case on consistency and output, but Kudus has elite ball-carrying
                and unpredictability.
              </Text>
            </Card>
            <Card label="Stats Case">
              <Text style={styles.answerMuted}>Goals, assists, minutes, chance creation and dribbles this season.</Text>
            </Card>
            <Card label="Counterargument">
              <Text style={styles.answerMuted}>
                Kudus's versatility and physicality make him more disruptive against structured defences.
              </Text>
            </Card>
            <TouchableOpacity style={styles.generateButton}>
              <Text style={styles.generateText}>Generate Debate Card</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 110 },
  askBox: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: spacing.xl,
  },
  askPlaceholder: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  questionRow: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 18,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  questionText: { fontFamily: fonts.body, fontSize: 13.5, color: colors.text },
  askedQuestion: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginBottom: 16 },
  answerText: { fontFamily: fonts.body, fontSize: 13.5, color: colors.text, lineHeight: 20 },
  answerMuted: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, lineHeight: 19 },
  generateButton: {
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  generateText: { fontFamily: fonts.bodySemibold, fontSize: 12, color: colors.amber },
});

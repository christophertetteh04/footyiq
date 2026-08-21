import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, radius } from "../theme/colors";
import { fonts } from "../theme/typography";

type Tone = "muted" | "amber" | "slate";

export function Chip({
  children,
  tone = "muted",
}: {
  children: string;
  tone?: Tone;
}) {
  const toneStyle =
    tone === "amber"
      ? { backgroundColor: colors.amberSoft, borderColor: colors.amberBorder }
      : tone === "slate"
        ? { backgroundColor: colors.slateSoft, borderColor: colors.slateBorder }
        : { backgroundColor: colors.chipBg, borderColor: colors.cardBorder };

  const textColor =
    tone === "amber"
      ? colors.amber
      : tone === "slate"
        ? colors.slate
        : colors.muted;

  return (
    <View style={[styles.chip, toneStyle]}>
      <Text style={[styles.text, { color: textColor }]}>
        {children.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.control,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  text: {
    fontFamily: fonts.bodySemibold,
    fontSize: 10,
  },
});

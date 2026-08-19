import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { colors, spacing } from "../theme/colors";
import { fonts } from "../theme/typography";
import { useAuth } from "../auth/AuthContext";

export function LoginScreen({ onSwitchToRegister }: { onSwitchToRegister: () => void }) {
  const { login, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!email || !password) return;
    setSubmitting(true);
    try {
      await login(email, password);
    } catch {
      // error is already surfaced via useAuth().error
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Text style={styles.headline}>FootyIQ</Text>
      <Text style={styles.tagline}>Scores tell you what happened. FootyIQ tells you why.</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={colors.muted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color={colors.amber} /> : <Text style={styles.buttonText}>Log in</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={onSwitchToRegister} style={{ marginTop: spacing.lg }}>
        <Text style={styles.switchText}>
          New here? <Text style={{ color: colors.amber }}>Create an account</Text>
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, justifyContent: "center", paddingHorizontal: spacing.xl },
  headline: { fontFamily: fonts.scoreboard, fontSize: 40, color: colors.amber, textAlign: "center" },
  tagline: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, textAlign: "center", marginTop: 6, marginBottom: spacing.xxl },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 14,
    marginBottom: spacing.md,
  },
  error: { fontFamily: fonts.body, fontSize: 12.5, color: colors.danger, marginBottom: spacing.md },
  button: {
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: colors.amberBorder,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  buttonText: { fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.amber },
  switchText: { fontFamily: fonts.body, fontSize: 12.5, color: colors.muted, textAlign: "center" },
});

import React, { useState } from "react";
import { Alert, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { sendPasswordResetEmail } from "firebase/auth";

import Brand from "../../shared/components/Brand";
import Input from "../../shared/components/Input";
import Button from "../../shared/components/Button";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";
import { auth } from "../../shared/firebase/firebase";
import { signInWithEmail } from "./authService";

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const onSignIn = async () => {
    try {
      setLoading(true);
      await signInWithEmail(email.trim(), password);
    } catch (e: any) {
      Alert.alert("Sign in failed", e?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const onForgotPassword = async () => {
    try {
      const e = email.trim();
      if (!e) {
        Alert.alert("Email required", "Enter your email first, then tap 'Forgot password?'.");
        return;
      }
      setResetLoading(true);
      await sendPasswordResetEmail(auth, e);
      Alert.alert("Reset email sent", "Check your inbox to reset your password.");
    } catch (e: any) {
      Alert.alert("Reset failed", e?.message ?? "Unknown error");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Brand subtitle="Secure access for citizens & verified volunteers" />
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Sign In</Text>
          <Text style={styles.subtitle}>
            Use your registered email and password to continue.
          </Text>

          <View style={{ height: spacing.lg }} />

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <View style={{ height: spacing.md }} />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <View style={{ height: spacing.md }} />
          <TouchableOpacity onPress={onForgotPassword} disabled={resetLoading} style={styles.forgotWrap}>
            <Text style={styles.forgotText}>
              {resetLoading ? "Sending reset email..." : "Forgot password?"}
            </Text>
          </TouchableOpacity>

          <View style={{ height: spacing.lg }} />
          <Button
            title={loading ? "Signing in..." : "Sign In"}
            onPress={onSignIn}
            disabled={loading}
            loading={loading}
          />

          <View style={{ height: spacing.md }} />
          <Text style={styles.note}>
            Volunteers must be approved by Admin before access is activated.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: spacing.xl },
  header: { marginBottom: spacing.lg },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.xl,
  },
  title: { fontSize: typography.h1, fontWeight: "900", color: colors.text },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    color: colors.muted,
    lineHeight: 20,
  },
  forgotWrap: { alignSelf: "flex-end", paddingVertical: spacing.xs, paddingHorizontal: spacing.xs },
  forgotText: { fontSize: typography.caption, color: colors.primary, fontWeight: "800" },
  note: { fontSize: typography.caption, color: colors.muted, lineHeight: 18 },
});
import React, { useState } from "react";
import { Alert, SafeAreaView, StyleSheet, Text, View } from "react-native";

import Brand from "../../shared/components/Brand";
import Input from "../../shared/components/Input";
import Button from "../../shared/components/Button";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";
import { signInWithEmail } from "./authService";

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Brand subtitle="Secure access for citizens & verified volunteers" />
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Sign In</Text>
          <Text style={styles.subtitle}>Use your registered email and password to continue.</Text>

          <View style={{ height: spacing.lg }} />

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <View style={{ height: spacing.md }} />
          <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />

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
  note: { fontSize: typography.caption, color: colors.muted, lineHeight: 18 },
});

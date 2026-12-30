import React, { useEffect } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import Brand from "../shared/components/Brand";
import { colors } from "../shared/theme/colors";
import { spacing } from "../shared/theme/spacing";
import { typography } from "../shared/theme/typography";

type Props = { onDone: () => void };

export default function IntroScreen({ onDone }: Props) {
  useEffect(() => {
    const t = setTimeout(onDone, 900);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <View style={styles.container}>
      <Brand variant="logoOnly" size={86} />
      <Text style={styles.title}>OCEANIX</Text>
      <Text style={styles.subtitle}>Disaster Response & Coordination System</Text>

      <View style={{ height: spacing.xl }} />
      <ActivityIndicator />

      <View style={{ height: spacing.xl }} />
      <Text style={styles.footer}>Government-grade reporting • Verified volunteer support</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  title: {
    marginTop: spacing.md,
    fontSize: typography.h1,
    fontWeight: "900",
    color: colors.text,
    letterSpacing: 1,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    color: colors.muted,
    textAlign: "center",
    maxWidth: 340,
    lineHeight: 20,
  },
  footer: {
    fontSize: typography.caption,
    color: colors.muted,
    textAlign: "center",
    maxWidth: 340,
    lineHeight: 18,
  },
});

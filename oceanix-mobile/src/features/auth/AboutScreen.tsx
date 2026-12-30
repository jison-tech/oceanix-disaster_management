import React from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

import Brand from "../../shared/components/Brand";
import Button from "../../shared/components/Button";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

export default function AboutScreen() {
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.headerCard}>
          <Brand subtitle="Disaster Response & Coordination" />
          <View style={{ height: spacing.md }} />
          <Text style={styles.title}>Citizen Reporting Platform</Text>
          <Text style={styles.sub}>
            Official-style workflow for incident reporting, shelters, and verified volunteer
            assistance.
          </Text>

          <View style={{ height: spacing.lg }} />
          <View style={styles.bullets}>
            <Text style={styles.bullet}>
              • Real-time incident reporting with structured details
            </Text>
            <Text style={styles.bullet}>
              • Shelter & essentials information for affected citizens
            </Text>
            <Text style={styles.bullet}>
              • Verified volunteer operations (admin approval required)
            </Text>
          </View>
        </View>

        <View style={{ height: spacing.lg }} />

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Continue</Text>
          <Text style={styles.sectionText}>
            Sign in to access citizen services or volunteer workflows.
          </Text>

          <View style={{ height: spacing.lg }} />
          <Button title="Sign In" onPress={() => navigation.navigate("SignIn")} />
          <View style={{ height: spacing.md }} />
          <Button
            title="Create Account"
            variant="secondary"
            onPress={() => navigation.navigate("SignUp")}
          />
        </View>

        <View style={{ height: spacing.lg }} />
        <Text style={styles.disclaimer}>
          Please provide accurate information. False reporting may lead to account restriction.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: spacing.xl },

  headerCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.xl,
  },
  title: {
    fontSize: typography.h1,
    fontWeight: "900",
    color: colors.text,
  },
  sub: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    color: colors.muted,
    lineHeight: 20,
  },
  bullets: { gap: spacing.xs as any },
  bullet: {
    fontSize: typography.body,
    color: colors.text,
    lineHeight: 20,
  },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.text,
  },
  sectionText: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    color: colors.muted,
    lineHeight: 20,
  },
  disclaimer: {
    fontSize: typography.caption,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 18,
  },
});

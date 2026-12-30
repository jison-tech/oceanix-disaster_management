import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Brand from "../../shared/components/Brand";
import Button from "../../shared/components/Button";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

export default function MissingPeopleScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Brand subtitle="Missing Person Support" />

        <View style={{ height: spacing.xl }} />

        <View style={styles.heroCard}>
          <View style={styles.iconWrap}>
            <Ionicons name="people-outline" size={28} color={colors.primary} />
          </View>
          <Text style={styles.title}>Missing Person Reporting</Text>
          <Text style={styles.text}>
            This module will allow citizens to register missing person reports, track case status,
            and share verified last-seen information during emergency situations.
          </Text>
        </View>

        <View style={{ height: spacing.lg }} />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Planned Features</Text>
          <Text style={styles.cardText}>• Register missing person details</Text>
          <Text style={styles.cardText}>• Last seen location and time</Text>
          <Text style={styles.cardText}>• Contact number for reporting updates</Text>
          <Text style={styles.cardText}>• Case status monitoring</Text>
          <Text style={styles.cardText}>• Admin and volunteer verification workflow</Text>
        </View>

        <View style={{ height: spacing.lg }} />

        <Button title="Coming Soon" onPress={() => {}} disabled />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.xl, paddingBottom: spacing.xxl },

  heroCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.xl,
    alignItems: "center",
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: colors.chipBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.h1,
    fontWeight: "900",
    color: colors.text,
    textAlign: "center",
  },
  text: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    lineHeight: 22,
    color: colors.muted,
    textAlign: "center",
  },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.xl,
  },
  cardTitle: {
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.text,
    marginBottom: spacing.md,
  },
  cardText: {
    fontSize: typography.body,
    color: colors.muted,
    lineHeight: 22,
    marginBottom: spacing.xs,
  },
});

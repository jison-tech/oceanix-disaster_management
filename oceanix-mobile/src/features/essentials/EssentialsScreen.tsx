import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Brand from "../../shared/components/Brand";
import Button from "../../shared/components/Button";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

export default function EssentialsScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Brand subtitle="Essential Resource Requests" />

        <View style={{ height: spacing.xl }} />

        <View style={styles.heroCard}>
          <View style={styles.iconWrap}>
            <Ionicons name="cube-outline" size={28} color={colors.primary} />
          </View>
          <Text style={styles.title}>Request Essential Supplies</Text>
          <Text style={styles.text}>
            This module will support requests for food, drinking water, medicines, blankets, and
            emergency relief supplies during disaster response situations.
          </Text>
        </View>

        <View style={{ height: spacing.lg }} />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Planned Request Categories</Text>
          <Text style={styles.cardText}>• Food packets</Text>
          <Text style={styles.cardText}>• Drinking water</Text>
          <Text style={styles.cardText}>• Medicines</Text>
          <Text style={styles.cardText}>• Blankets and clothing</Text>
          <Text style={styles.cardText}>• Baby care and sanitary kits</Text>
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

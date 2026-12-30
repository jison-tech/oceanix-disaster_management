import React from "react";
import { FlatList, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Brand from "../../shared/components/Brand";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

const CONTACTS = [
  { id: "1", title: "National Emergency Response", number: "112" },
  { id: "2", title: "Ambulance", number: "108" },
  { id: "3", title: "Fire Service", number: "101" },
  { id: "4", title: "Police Control Room", number: "100" },
  { id: "5", title: "Disaster Control Room", number: "1070" },
];

export default function EmergencyContactScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={CONTACTS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <>
            <Brand subtitle="Emergency Contact Directory" />
            <View style={{ height: spacing.xl }} />

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Critical Helplines</Text>
              <Text style={styles.infoText}>
                These numbers can be used during urgent emergency situations. Always verify the
                appropriate regional number during state-level disaster operations.
              </Text>
            </View>

            <View style={{ height: spacing.lg }} />
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.iconWrap}>
              <Ionicons name="call-outline" size={22} color={colors.primary} />
            </View>

            <View style={styles.cardTextWrap}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.number}>{item.number}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.xl, paddingBottom: spacing.xxl },

  infoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.xl,
  },
  infoTitle: {
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.text,
  },
  infoText: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    lineHeight: 22,
    color: colors.muted,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.chipBg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  cardTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: typography.body,
    fontWeight: "900",
    color: colors.text,
  },
  number: {
    marginTop: spacing.xs,
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.primary,
  },
});

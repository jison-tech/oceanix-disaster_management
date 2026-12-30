import React from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Brand from "../../shared/components/Brand";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";
import { useAuth } from "../auth/AuthContext";

export default function SearchScreen() {
  const { profile } = useAuth();
  const userName = profile?.fullName?.split(" ")?.[0] || "User";

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Brand subtitle="Search & Risk Map" />
          <View style={styles.userBadge}>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userSub}>Citizen</Text>
          </View>
        </View>

        <View style={{ height: spacing.xxl }} />

        <View style={styles.comingCard}>
          <View style={styles.iconWrap}>
            <Ionicons name="search-outline" size={34} color={colors.primary} />
          </View>

          <Text style={styles.title}>Coming Soon</Text>
          <Text style={styles.text}>
            The Search and Risk Map module is planned for a future phase. This section will later
            support location search, disaster map layers, and nearby emergency intelligence.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  container: {
    flex: 1,
    padding: spacing.xl,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.md as any,
  },

  userBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    alignItems: "flex-end",
  },

  userName: {
    fontSize: typography.body,
    fontWeight: "900",
    color: colors.text,
  },

  userSub: {
    fontSize: typography.caption,
    color: colors.muted,
  },

  comingCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: spacing.xxl,
    alignItems: "center",
    justifyContent: "center",
  },

  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: colors.chipBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },

  title: {
    fontSize: typography.h1,
    fontWeight: "900",
    color: colors.text,
  },

  text: {
    marginTop: spacing.md,
    fontSize: typography.body,
    lineHeight: 22,
    color: colors.muted,
    textAlign: "center",
    maxWidth: 320,
  },
});

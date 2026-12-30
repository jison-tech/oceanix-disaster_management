import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Brand from "../../shared/components/Brand";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

export default function HelpScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Brand subtitle="Help & Guidance" />

        <View style={{ height: spacing.xl }} />

        <Section
          icon="alert-circle-outline"
          title="How to Report an Emergency"
          text="Use the floating Alert button in the bottom navigation. Choose Camera or Gallery, add emergency details, attach GPS, and submit the alert."
        />

        <Section
          icon="document-text-outline"
          title="How to View Reports"
          text="Open the Reports tab to check your submitted reports and see community reports from other users of the app."
        />

        <Section
          icon="home-outline"
          title="How to Find Shelters"
          text="Open the sidebar from the Home screen and choose Nearby Shelter to view available shelter locations and capacity information."
        />

        <Section
          icon="shield-outline"
          title="Safety Guidance"
          text="Only submit genuine emergency reports. Follow official evacuation instructions and avoid sharing misleading or false information."
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({
  icon,
  title,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={24} color={colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.xl, paddingBottom: spacing.xxl },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },

  iconWrap: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: colors.chipBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },

  title: {
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.text,
  },

  text: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    lineHeight: 22,
    color: colors.muted,
  },
});

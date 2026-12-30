import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

export default function VolunteerHomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Volunteer Dashboard</Text>
      <Text style={styles.text}>Assigned tasks and pending requests will appear here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.xl },
  title: { fontSize: typography.h2, fontWeight: "700", color: colors.text },
  text: { marginTop: spacing.md, color: colors.muted, fontSize: typography.body },
});

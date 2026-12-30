import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Button from "../../shared/components/Button";
import { useAuth } from "../auth/AuthContext";
import { signOutApp } from "../auth/authService";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

export default function VolunteerPendingScreen() {
  const { refreshProfile } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Volunteer Approval Pending</Text>
      <Text style={styles.text}>
        Your volunteer profile is under review. You will get access once approved.
      </Text>
      <View style={{ height: spacing.xl }} />
      <Button title="Check again" onPress={refreshProfile} />
      <View style={{ height: spacing.md }} />
      <Button title="Sign out" variant="secondary" onPress={signOutApp} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.xl },
  title: { fontSize: typography.h2, fontWeight: "700", color: colors.text },
  text: { marginTop: spacing.md, color: colors.muted, fontSize: typography.body },
});

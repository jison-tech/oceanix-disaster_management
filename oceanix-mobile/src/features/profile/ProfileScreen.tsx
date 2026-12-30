import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Brand from "../../shared/components/Brand";
import Button from "../../shared/components/Button";

import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

import { useAuth } from "../auth/AuthContext";
import { signOutApp } from "../auth/authService";
import { getUserProfile, UserProfileDoc } from "./userService";

function initialsFromName(name?: string) {
  if (!name) return "OX";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function roleLabel(role?: string) {
  if (role === "VOLUNTEER") return "Volunteer";
  return "Citizen";
}

function volunteerStatusLabel(status?: string, verified?: boolean) {
  if (verified || status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  return "Pending";
}

function volunteerStatusColor(status?: string, verified?: boolean) {
  if (verified || status === "approved") return colors.success;
  if (status === "rejected") return colors.danger;
  return colors.warning;
}

export default function ProfileScreen() {
  const { user, profile, refreshProfile } = useAuth();

  const [userDoc, setUserDoc] = useState<UserProfileDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const displayName = useMemo(() => {
    return userDoc?.fullName || profile?.fullName || user?.displayName || "OCEANIX User";
  }, [userDoc?.fullName, profile?.fullName, user?.displayName]);

  const displayEmail = userDoc?.email || profile?.email || user?.email || "Not available";
  const displayPhone = userDoc?.phone || profile?.phone || "Not available";
  const displayRole = roleLabel(userDoc?.role || profile?.role);

  const locationText = userDoc?.location
    ? `${userDoc.location.city}, ${userDoc.location.district}, ${userDoc.location.state}`
    : "Location not available";

  const volunteerStatus =
    userDoc?.role === "VOLUNTEER" || profile?.role === "VOLUNTEER"
      ? volunteerStatusLabel(
          userDoc?.volunteerStatus || profile?.volunteerStatus,
          userDoc?.verified ?? profile?.verified,
        )
      : null;

  const volunteerStatusBg = volunteerStatusColor(
    userDoc?.volunteerStatus || profile?.volunteerStatus,
    userDoc?.verified ?? profile?.verified,
  );

  const loadProfileDetails = async () => {
    if (!user?.uid) {
      setUserDoc(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      await refreshProfile();
      const doc = await getUserProfile(user.uid);
      setUserDoc(doc);
    } catch (e: any) {
      console.log("Failed to load profile details:", e?.message ?? e);
      setUserDoc(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfileDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfileDetails();
    setRefreshing(false);
  };

  const onSignOut = async () => {
    try {
      setSigningOut(true);
      await signOutApp();
    } catch (e: any) {
      Alert.alert("Sign out failed", e?.message ?? "Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.topRow}>
          <Brand subtitle="Account & Settings" />
        </View>

        <View style={{ height: spacing.lg }} />

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Loading profile...</Text>
          </View>
        ) : (
          <>
            <View style={styles.heroCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initialsFromName(displayName)}</Text>
              </View>

              <View style={styles.heroTextWrap}>
                <Text style={styles.name}>{displayName}</Text>

                <View style={styles.roleRow}>
                  <View style={styles.roleChip}>
                    <Text style={styles.roleChipText}>{displayRole}</Text>
                  </View>

                  {volunteerStatus ? (
                    <View style={[styles.statusChip, { backgroundColor: volunteerStatusBg }]}>
                      <Text style={styles.statusChipText}>{volunteerStatus}</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>

            <View style={{ height: spacing.lg }} />

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Personal Information</Text>

              <View style={{ height: spacing.md }} />

              <InfoRow icon="mail-outline" label="Email" value={displayEmail} />
              <InfoRow icon="call-outline" label="Phone" value={displayPhone} />
              <InfoRow icon="person-outline" label="Role" value={displayRole} />
              <InfoRow
                icon="finger-print-outline"
                label="User ID"
                value={user?.uid || "Not available"}
              />
            </View>

            <View style={{ height: spacing.lg }} />

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Location</Text>

              <View style={{ height: spacing.md }} />

              <InfoRow icon="location-outline" label="Registered Location" value={locationText} />
            </View>

            <View style={{ height: spacing.lg }} />

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Account Status</Text>

              <View style={{ height: spacing.md }} />

              <InfoRow
                icon="shield-checkmark-outline"
                label="Authentication"
                value={user ? "Signed in" : "Signed out"}
              />
              <InfoRow
                icon="cloud-done-outline"
                label="Profile Sync"
                value={userDoc ? "Available in Firestore" : "Using auth fallback"}
              />
              {volunteerStatus ? (
                <InfoRow
                  icon="checkmark-done-outline"
                  label="Volunteer Approval"
                  value={volunteerStatus}
                />
              ) : null}
            </View>

            <View style={{ height: spacing.lg }} />

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Actions</Text>

              <View style={{ height: spacing.md }} />

              <Button title="Refresh Profile" variant="secondary" onPress={onRefresh} />
              <View style={{ height: spacing.md }} />
              <Button title="Sign Out" variant="danger" onPress={onSignOut} loading={signingOut} />
            </View>

            <View style={{ height: spacing.lg }} />

            <Text style={styles.footerText}>OCEANIX_SYSTEM • Citizen Mobile Module</Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>

      <View style={styles.infoTextWrap}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  container: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  loadingWrap: {
    flex: 1,
    minHeight: 300,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    color: colors.muted,
  },

  heroCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg as any,
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.chipBg,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.primary,
  },

  heroTextWrap: {
    flex: 1,
  },

  name: {
    fontSize: typography.h1,
    fontWeight: "900",
    color: colors.text,
  },

  roleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm as any,
    marginTop: spacing.sm,
  },

  roleChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.chipBg,
  },

  roleChipText: {
    color: colors.primary,
    fontSize: typography.caption,
    fontWeight: "900",
  },

  statusChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
  },

  statusChipText: {
    color: "#FFFFFF",
    fontSize: typography.caption,
    fontWeight: "900",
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
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: spacing.md,
    gap: spacing.md as any,
  },

  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.chipBg,
    alignItems: "center",
    justifyContent: "center",
  },

  infoTextWrap: {
    flex: 1,
  },

  infoLabel: {
    fontSize: typography.caption,
    color: colors.muted,
    fontWeight: "800",
    marginBottom: 2,
  },

  infoValue: {
    fontSize: typography.body,
    color: colors.text,
    fontWeight: "700",
    lineHeight: 20,
  },

  footerText: {
    textAlign: "center",
    fontSize: typography.caption,
    color: colors.muted,
  },
});

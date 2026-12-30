import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Brand from "../../shared/components/Brand";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

import { useAuth } from "../auth/AuthContext";
import type { Report, ReportSeverity } from "./types";
import { listPendingActions } from "./sqlite";
import { isOnline } from "./syncManager";
import { listCommunityReports, listMyReports } from "./reportService";

type FilterMode = "MY" | "COMMUNITY";

function formatTime(ms: number) {
  try {
    return new Date(ms).toLocaleString();
  } catch {
    return `${ms}`;
  }
}

function severityColor(s: ReportSeverity) {
  if (s === "LOW") return colors.success;
  if (s === "MEDIUM") return colors.warning;
  if (s === "HIGH") return colors.danger;
  return colors.danger;
}

export default function ReportsScreen() {
  const { user, profile } = useAuth();
  const uid = user?.uid;
  const userName = profile?.fullName?.split(" ")?.[0] || "User";

  const [refreshing, setRefreshing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [online, setOnline] = useState<boolean>(true);

  const [mode, setMode] = useState<FilterMode>("MY");

  const [myReports, setMyReports] = useState<Report[]>([]);
  const [communityReports, setCommunityReports] = useState<Report[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);

  const loadState = async () => {
    if (!uid) return;

    setOnline(await isOnline());

    const pending = await listPendingActions();
    setPendingCount(pending.length);

    try {
      setLoadingReports(true);

      const [mine, community] = await Promise.all([listMyReports(uid), listCommunityReports(uid)]);

      setMyReports(mine);
      setCommunityReports(community);
    } catch (e: any) {
      console.log("Failed to load reports:", e?.message ?? e);
      setMyReports([]);
      setCommunityReports([]);
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    loadState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadState();
    setRefreshing(false);
  };

  const visibleReports = mode === "MY" ? myReports : communityReports;

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={visibleReports}
        keyExtractor={(item) => `${mode}_${item.id}`}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <View style={styles.topRow}>
              <Brand subtitle="Report History & Community Feed" />
              <View style={styles.userBadge}>
                <Text style={styles.userName}>{userName}</Text>
                <Text style={styles.userSub}>Citizen</Text>
              </View>
            </View>

            <View style={{ height: spacing.md }} />

            <View style={styles.statusRow}>
              <View style={styles.statusPill}>
                <Text style={styles.statusPillLabel}>Network</Text>
                <Text style={styles.statusPillValue}>{online ? "ONLINE" : "OFFLINE"}</Text>
              </View>

              <View style={styles.statusPill}>
                <Text style={styles.statusPillLabel}>Pending Uploads</Text>
                <Text style={styles.statusPillValue}>{pendingCount}</Text>
              </View>
            </View>

            <View style={{ height: spacing.lg }} />

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Reports Dashboard</Text>
              <Text style={styles.infoText}>
                Use the floating Alert button to create a new emergency report. This page is for
                tracking your own reports and viewing reports submitted by other users.
              </Text>
            </View>

            <View style={{ height: spacing.lg }} />

            <View style={styles.segmentWrap}>
              <Pressable
                onPress={() => setMode("MY")}
                style={[styles.segmentBtn, mode === "MY" && styles.segmentBtnActive]}
              >
                <Text style={[styles.segmentText, mode === "MY" && styles.segmentTextActive]}>
                  My Reports
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setMode("COMMUNITY")}
                style={[styles.segmentBtn, mode === "COMMUNITY" && styles.segmentBtnActive]}
              >
                <Text
                  style={[styles.segmentText, mode === "COMMUNITY" && styles.segmentTextActive]}
                >
                  Community Reports
                </Text>
              </Pressable>
            </View>

            <View style={{ height: spacing.lg }} />

            <Text style={styles.sectionTitle}>
              {mode === "MY" ? "My Reports" : "Community Reports"}
            </Text>
            <Text style={styles.sectionSub}>
              {loadingReports
                ? "Loading reports..."
                : mode === "MY"
                  ? "Reports you submitted from this account."
                  : "Reports submitted by other users of the app."}
            </Text>

            <View style={{ height: spacing.sm }} />
          </View>
        }
        ListEmptyComponent={
          loadingReports ? (
            <View style={{ padding: spacing.xl, alignItems: "center" }}>
              <ActivityIndicator />
              <Text style={styles.mutedText}>Loading reports…</Text>
            </View>
          ) : (
            <View style={{ padding: spacing.xl }}>
              <Text style={styles.mutedText}>
                {mode === "MY"
                  ? "No reports submitted yet. Use the Alert button to create your first report."
                  : "No community reports are available yet."}
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.reportCard}>
            <View style={styles.reportTopRow}>
              <Text style={styles.reportType}>{item.type}</Text>
              <View style={[styles.badge, { backgroundColor: severityColor(item.severity) }]}>
                <Text style={styles.badgeText}>{item.severity}</Text>
              </View>
            </View>

            <Text style={styles.reportDesc} numberOfLines={3}>
              {item.description}
            </Text>

            <View style={{ height: spacing.sm }} />

            <View style={styles.metaRow}>
              <Text style={styles.metaText}>Status: {item.status}</Text>
              <Text style={styles.metaText}>{formatTime(item.createdAt)}</Text>
            </View>

            <View style={{ height: spacing.xs }} />

            <Text style={styles.locationText}>
              GPS: {item.location?.latitude?.toFixed?.(4) ?? "-"},{" "}
              {item.location?.longitude?.toFixed?.(4) ?? "-"}
            </Text>

            {mode === "COMMUNITY" ? (
              <>
                <View style={{ height: spacing.xs }} />
                <Text style={styles.locationText}>Reporter: Community User</Text>
              </>
            ) : null}

            {item.photoUrl ? <Image source={{ uri: item.photoUrl }} style={styles.photo} /> : null}

            {item.evidenceMeta ? (
              <>
                <View style={{ height: spacing.xs }} />
                <Text style={styles.locationText}>
                  Evidence: {item.evidenceMeta.source ?? "-"} •{" "}
                  {item.evidenceMeta.fileName || "Unnamed file"}
                </Text>
              </>
            ) : null}
          </View>
        )}
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  headerWrap: {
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

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm as any,
  },

  statusPill: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },

  statusPillLabel: {
    fontSize: typography.caption,
    color: colors.muted,
    fontWeight: "800",
  },

  statusPillValue: {
    marginTop: 2,
    fontSize: typography.body,
    color: colors.text,
    fontWeight: "900",
  },

  infoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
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
    color: colors.muted,
    lineHeight: 20,
  },

  segmentWrap: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 4,
  },

  segmentBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  segmentBtnActive: {
    backgroundColor: colors.chipBg,
  },

  segmentText: {
    fontSize: typography.caption,
    fontWeight: "900",
    color: colors.muted,
  },

  segmentTextActive: {
    color: colors.primary,
  },

  sectionTitle: {
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.text,
  },

  sectionSub: {
    marginTop: spacing.xs,
    fontSize: typography.body,
    color: colors.muted,
  },

  reportCard: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.md,
    padding: spacing.xl,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  reportTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  reportType: {
    fontSize: typography.h3,
    fontWeight: "900",
    color: colors.text,
  },

  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
  },

  badgeText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: typography.caption,
  },

  photo: {
    width: "100%",
    height: 180,
    marginTop: spacing.sm,
    borderRadius: 12,
    backgroundColor: colors.chipBg,
  },
  reportDesc: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    color: colors.muted,
    lineHeight: 20,
  },

  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  metaText: {
    fontSize: typography.caption,
    color: colors.muted,
    fontWeight: "800",
  },

  locationText: {
    fontSize: typography.caption,
    color: colors.muted,
    fontWeight: "700",
  },

  mutedText: {
    marginTop: spacing.sm,
    fontSize: typography.caption,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 18,
  },
});

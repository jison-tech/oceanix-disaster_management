import React, { useMemo, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";

import Brand from "../../shared/components/Brand";
import Button from "../../shared/components/Button";
import Input from "../../shared/components/Input";

import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

import { useAuth } from "../auth/AuthContext";
import type { Report, ReportSeverity, ReportType } from "./types";
import { enqueuePendingAction } from "./sqlite";
import { isOnline } from "./syncManager";
import { createReportInFirestore } from "./reportService";

type PickedImage = {
  uri: string;
  fileName?: string;
  mimeType?: string;
  width?: number;
  height?: number;
  source: "CAMERA" | "GALLERY";
};

function nowId() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function severityColor(s: ReportSeverity) {
  if (s === "LOW") return colors.success;
  if (s === "MEDIUM") return colors.warning;
  if (s === "HIGH") return colors.danger;
  return colors.danger;
}

export default function AlertsScreen() {
  const { user } = useAuth();
  const uid = user?.uid;

  const [picked, setPicked] = useState<PickedImage | null>(null);

  const [type, setType] = useState<ReportType>("FLOOD");
  const [severity, setSeverity] = useState<ReportSeverity>("HIGH");
  const [description, setDescription] = useState("");

  const [geo, setGeo] = useState<{ latitude: number; longitude: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyPicker, setBusyPicker] = useState(false);

  const severityBadge = useMemo(() => {
    return { backgroundColor: severityColor(severity) };
  }, [severity]);

  const openGallery = async () => {
    try {
      setBusyPicker(true);

      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission needed", "Gallery permission is required to select an image.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });

      if (result.canceled) return;
      const asset = result.assets?.[0];
      if (!asset?.uri) return;

      setPicked({
        uri: asset.uri,
        fileName: asset.fileName ?? undefined,
        mimeType: asset.mimeType ?? undefined,
        width: asset.width,
        height: asset.height,
        source: "GALLERY",
      });
    } catch (e: any) {
      Alert.alert("Gallery failed", e?.message ?? "Could not open gallery.");
    } finally {
      setBusyPicker(false);
    }
  };

  const openCamera = async () => {
    try {
      setBusyPicker(true);

      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission needed", "Camera permission is required to take a photo.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });

      if (result.canceled) return;
      const asset = result.assets?.[0];
      if (!asset?.uri) return;

      setPicked({
        uri: asset.uri,
        fileName: asset.fileName ?? undefined,
        mimeType: asset.mimeType ?? undefined,
        width: asset.width,
        height: asset.height,
        source: "CAMERA",
      });
    } catch (e: any) {
      Alert.alert("Camera failed", e?.message ?? "Could not open camera.");
    } finally {
      setBusyPicker(false);
    }
  };

  const attachGps = async () => {
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== "granted") {
        Alert.alert("Permission needed", "Location permission is required to attach GPS.");
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setGeo({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    } catch (e: any) {
      Alert.alert("Location failed", e?.message ?? "Could not fetch current location.");
    }
  };

  const resetForm = () => {
    setPicked(null);
    setType("FLOOD");
    setSeverity("HIGH");
    setDescription("");
    setGeo(null);
  };

  const onSubmit = async () => {
    if (!uid) return Alert.alert("Not signed in", "Please sign in first.");
    if (!picked) return Alert.alert("Image required", "Please choose camera or gallery first.");
    if (!description.trim()) {
      return Alert.alert("Description required", "Please describe the emergency.");
    }

    setSubmitting(true);
    try {
      let finalGeo = geo;

      if (!finalGeo) {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (perm.status === "granted") {
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          finalGeo = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          setGeo(finalGeo);
        }
      }

      if (!finalGeo) {
        Alert.alert("Location needed", "Please attach GPS before submitting.");
        return;
      }

      const report: Report = {
        id: nowId(),
        type,
        description: description.trim(),
        severity,
        status: "OPEN",
        location: {
          latitude: finalGeo.latitude,
          longitude: finalGeo.longitude,
        },
        createdBy: uid,
        createdAt: Date.now(),
        evidenceMeta: {
          fileName: picked.fileName,
          mimeType: picked.mimeType,
          width: picked.width,
          height: picked.height,
          source: picked.source,
        },
      };

      const onlineNow = await isOnline();

      if (onlineNow) {
        await createReportInFirestore(report);
        Alert.alert(
          "Alert submitted",
          "Your alert report was submitted successfully. Only image metadata was stored because cloud file storage is not enabled.",
        );
      } else {
        await enqueuePendingAction({
          id: report.id,
          type: "CREATE_REPORT",
          payload: JSON.stringify(report),
          createdAt: Date.now(),
        });

        Alert.alert(
          "Saved offline",
          "No internet. Alert report was stored locally and will sync when network returns.",
        );
      }

      resetForm();
    } catch (e: any) {
      Alert.alert("Submit failed", e?.message ?? "Could not submit alert.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Brand subtitle="Emergency Alert Reporting" />

        <View style={{ height: spacing.xl }} />

        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Report an Emergency</Text>
          <Text style={styles.heroText}>
            Capture or choose an image, describe the situation, and submit an alert. Since Storage
            is not enabled, only the report and image metadata are stored for now.
          </Text>
        </View>

        <View style={{ height: spacing.lg }} />

        {/* Actions */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={openGallery}
            disabled={busyPicker}
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.pressed,
              busyPicker && styles.disabled,
            ]}
          >
            <View style={styles.iconCircle}>
              <Ionicons name="images-outline" size={26} color={colors.primary} />
            </View>
            <Text style={styles.actionTitle}>Gallery</Text>
            <Text style={styles.actionSub}>Choose an existing image</Text>
          </Pressable>

          <Pressable
            onPress={openCamera}
            disabled={busyPicker}
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.pressed,
              busyPicker && styles.disabled,
            ]}
          >
            <View style={styles.iconCircle}>
              <Ionicons name="camera-outline" size={26} color={colors.primary} />
            </View>
            <Text style={styles.actionTitle}>Camera</Text>
            <Text style={styles.actionSub}>Take a new image</Text>
          </Pressable>
        </View>

        <View style={{ height: spacing.lg }} />

        {/* Preview */}
        <View style={styles.previewCard}>
          <Text style={styles.sectionTitle}>Selected Evidence</Text>

          {picked ? (
            <>
              <View style={{ height: spacing.md }} />
              <Image source={{ uri: picked.uri }} style={styles.previewImage} />
              <View style={{ height: spacing.md }} />
              <Text style={styles.metaText}>Source: {picked.source}</Text>
              <Text style={styles.metaText}>File: {picked.fileName || "Unknown"}</Text>
              <Text style={styles.metaText}>
                Size: {picked.width ?? "-"} × {picked.height ?? "-"}
              </Text>
            </>
          ) : (
            <View style={styles.previewEmpty}>
              <Ionicons name="image-outline" size={28} color={colors.muted} />
              <Text style={styles.previewEmptyText}>No image selected yet</Text>
            </View>
          )}
        </View>

        <View style={{ height: spacing.lg }} />

        {/* Report Form */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Alert Details</Text>

          <View style={{ height: spacing.md }} />

          <Text style={styles.label}>Type</Text>
          <View style={styles.chipRow}>
            {(["FLOOD", "FIRE", "CYCLONE", "EARTHQUAKE", "ACCIDENT", "OTHER"] as ReportType[]).map(
              (t) => {
                const active = t === type;
                return (
                  <Pressable
                    key={t}
                    onPress={() => setType(t)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{t}</Text>
                  </Pressable>
                );
              },
            )}
          </View>

          <View style={{ height: spacing.md }} />

          <Text style={styles.label}>Severity</Text>
          <View style={styles.sevRow}>
            {(["LOW", "MEDIUM", "HIGH", "CRITICAL"] as ReportSeverity[]).map((s) => {
              const active = s === severity;
              return (
                <Pressable
                  key={s}
                  onPress={() => setSeverity(s)}
                  style={[
                    styles.sevChip,
                    active && { borderColor: colors.primary, backgroundColor: colors.chipBg },
                  ]}
                >
                  <View style={[styles.sevDot, { backgroundColor: severityColor(s) }]} />
                  <Text style={[styles.sevText, active && { color: colors.primary }]}>{s}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={{ height: spacing.md }} />

          <Input
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Describe the emergency situation clearly."
            multiline
            style={{ height: 100, textAlignVertical: "top", paddingTop: spacing.md }}
          />

          <View style={{ height: spacing.md }} />

          <Pressable onPress={attachGps} style={styles.gpsBtn}>
            <Ionicons name="location-outline" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.gpsBtnText}>{geo ? "GPS attached" : "Attach GPS location"}</Text>
              {geo ? (
                <Text style={styles.gpsMeta}>
                  {geo.latitude.toFixed(4)}, {geo.longitude.toFixed(4)}
                </Text>
              ) : (
                <Text style={styles.gpsMeta}>Tap to capture your current location</Text>
              )}
            </View>
          </Pressable>

          <View style={{ height: spacing.lg }} />

          <View style={styles.submitRow}>
            <View style={[styles.sevBadge, severityBadge]}>
              <Text style={styles.sevBadgeText}>{severity}</Text>
            </View>
            <Button title="Submit Alert" onPress={onSubmit} loading={submitting} />
          </View>

          <View style={{ height: spacing.md }} />
          <Button title="Reset" variant="secondary" onPress={resetForm} />
        </View>

        <View style={{ height: spacing.lg }} />
        <Text style={styles.footerText}>
          Only metadata of the selected image is stored for now. Full image upload can be added
          later when cloud storage is enabled.
        </Text>
      </ScrollView>
    </SafeAreaView>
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

  heroCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.xl,
  },
  heroTitle: {
    fontSize: typography.h1,
    fontWeight: "900",
    color: colors.text,
  },
  heroText: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    lineHeight: 22,
    color: colors.muted,
  },

  actionRow: {
    flexDirection: "row",
    gap: spacing.md as any,
  },
  actionCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.lg,
    alignItems: "center",
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.6,
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: colors.chipBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  actionTitle: {
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.text,
  },
  actionSub: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    color: colors.muted,
    textAlign: "center",
  },

  previewCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.xl,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.text,
  },

  previewImage: {
    width: "100%",
    height: 220,
    borderRadius: 14,
    resizeMode: "cover",
    backgroundColor: colors.chipBg,
  },
  previewEmpty: {
    marginTop: spacing.md,
    height: 180,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  previewEmptyText: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    color: colors.muted,
  },
  metaText: {
    fontSize: typography.caption,
    color: colors.muted,
    lineHeight: 18,
  },

  label: {
    fontSize: typography.caption,
    color: colors.muted,
    fontWeight: "900",
    marginBottom: spacing.xs,
  },

  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm as any,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.chipBg,
  },
  chipText: {
    fontSize: typography.caption,
    fontWeight: "900",
    color: colors.text,
  },
  chipTextActive: {
    color: colors.primary,
  },

  sevRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm as any,
  },
  sevChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs as any,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  sevDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  sevText: {
    fontSize: typography.caption,
    fontWeight: "900",
    color: colors.text,
  },

  gpsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm as any,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.bg,
    padding: spacing.md,
  },
  gpsBtnText: {
    fontSize: typography.body,
    fontWeight: "900",
    color: colors.text,
  },
  gpsMeta: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    color: colors.muted,
  },

  submitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md as any,
  },
  sevBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  sevBadgeText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: typography.caption,
  },

  footerText: {
    fontSize: typography.caption,
    color: colors.muted,
    lineHeight: 18,
    textAlign: "center",
  },
});

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Location from "expo-location";
import { useNavigation } from "@react-navigation/native";

import Brand from "../../shared/components/Brand";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

import { useAuth } from "../auth/AuthContext";
import { addSavedCity, getSavedCities, removeSavedCity, SavedCity } from "../profile/userService";
import { fetchWeather, geocodeCity, aqiBand, weatherCodeLabel } from "./weatherService";
import { ROUTES } from "../../app/routes";

const AUTO_REFRESH_MS = 10 * 60 * 1000;

function formatHour(iso: string) {
  try {
    const d = new Date(iso);
    const h = d.getHours();
    const ampm = h >= 12 ? "pm" : "am";
    const hh = h % 12 || 12;
    return `${hh.toString().padStart(2, "0")}:00 ${ampm}`;
  } catch {
    return iso;
  }
}

function formatDay(date: string) {
  try {
    const d = new Date(date + "T00:00:00");
    const wd = d.toLocaleDateString(undefined, { weekday: "short" });
    const dd = d.toLocaleDateString(undefined, { day: "2-digit" });
    return `${wd} ${dd}`;
  } catch {
    return date;
  }
}

function sameCity(a: SavedCity | null, b: SavedCity | null) {
  if (!a || !b) return false;
  return a.name === b.name && a.latitude === b.latitude && a.longitude === b.longitude;
}

function weatherIcon(code?: number, isDay?: boolean) {
  const c = code ?? 0;
  if (c === 0) return isDay === false ? "🌙" : "☀️";
  if (c === 1) return isDay === false ? "🌙" : "🌤️";
  if (c === 2) return "⛅";
  if (c === 3) return "☁️";
  if (c === 45 || c === 48) return "🌫️";
  if ([51, 53, 55].includes(c)) return "🌦️";
  if ([61, 63, 65, 80, 81, 82].includes(c)) return "🌧️";
  if ([66, 67].includes(c)) return "🧊";
  if ([71, 73, 75, 77, 85, 86].includes(c)) return "❄️";
  if ([95, 96, 99].includes(c)) return "⛈️";
  return "⛅";
}

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { user, profile } = useAuth();
  const uid = user?.uid;

  const [cities, setCities] = useState<SavedCity[]>([]);
  const [activeCity, setActiveCity] = useState<SavedCity | null>(null);

  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<any>(null);

  // Add city modal
  const [addOpen, setAddOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [adding, setAdding] = useState(false);

  const userName = profile?.fullName?.split(" ")?.[0] || "User";
  const aqiInfo = useMemo(() => aqiBand(weather?.air?.usAqi), [weather?.air?.usAqi]);

  // =========================
  // ✅ Sidebar (Drawer-like)
  // =========================
  const [drawerOpen, setDrawerOpen] = useState(false);
  const slideX = useRef(new Animated.Value(-320)).current;

  const openDrawer = () => {
    setDrawerOpen(true);
    Animated.timing(slideX, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(slideX, {
      toValue: -320,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setDrawerOpen(false));
  };

  const navFromDrawer = (routeName: string) => {
    closeDrawer();
    setTimeout(() => navigation.navigate(routeName), 120);
  };

  // --------- GPS default ----------
  const trySetGpsAsDefault = async (): Promise<boolean> => {
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== "granted") return false;

      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const gpsCity: SavedCity = {
        name: "Current Location",
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      setActiveCity(gpsCity);
      return true;
    } catch {
      return false;
    }
  };

  const loadCities = async () => {
    if (!uid) return;
    try {
      const list = await getSavedCities(uid);
      const seed: SavedCity[] =
        list.length > 0
          ? list
          : [
              { name: "Chennai, Tamil Nadu", latitude: 13.0827, longitude: 80.2707 },
              { name: "Gokarna, Karnataka", latitude: 14.5479, longitude: 74.3188 },
              { name: "Varkala, Kerala", latitude: 8.7379, longitude: 76.7163 },
            ];

      if (list.length === 0) {
        for (const c of seed) {
          try {
            await addSavedCity(uid, c);
          } catch {}
        }
      }

      setCities(seed);

      const gpsOk = await trySetGpsAsDefault();
      if (!gpsOk) setActiveCity(seed[0] ?? null);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load cities.");
    }
  };

  const loadWeather = async (city: SavedCity) => {
    try {
      setError(null);
      setLoading(true);
      const snap = await fetchWeather({ latitude: city.latitude, longitude: city.longitude });
      setWeather(snap);
    } catch (e: any) {
      setError(e?.message ?? "Failed to fetch live data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    if (!activeCity) return;
    setRefreshing(true);
    loadWeather(activeCity);
  };

  const setupAutoRefresh = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (activeCity) loadWeather(activeCity);
    }, AUTO_REFRESH_MS);
  };

  useEffect(() => {
    loadCities();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  useEffect(() => {
    if (activeCity) {
      loadWeather(activeCity);
      setupAutoRefresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCity?.latitude, activeCity?.longitude, activeCity?.name]);

  const onAddCity = async () => {
    if (!uid) return;
    const q = cityQuery.trim();
    if (!q) return Alert.alert("City required", "Enter a city name (example: Chennai).");

    try {
      setAdding(true);
      const geo = await geocodeCity(q);
      if (!geo) return Alert.alert("Not found", "Try another city name.");

      const city: SavedCity = {
        name: geo.name,
        latitude: geo.point.latitude,
        longitude: geo.point.longitude,
      };

      await addSavedCity(uid, city);
      setCities((prev) => [city, ...prev]);
      setActiveCity(city);

      setCityQuery("");
      setAddOpen(false);
    } catch (e: any) {
      Alert.alert("Failed", e?.message ?? "Could not add city.");
    } finally {
      setAdding(false);
    }
  };

  const onRemoveCity = async (city: SavedCity) => {
    if (!uid) return;
    if (city.name === "Current Location") return;

    try {
      await removeSavedCity(uid, city);
      setCities((prev) => prev.filter((c) => !sameCity(c, city)));
      if (sameCity(activeCity, city)) setActiveCity(cities[0] ?? null);
    } catch (e: any) {
      Alert.alert("Failed", e?.message ?? "Could not remove city.");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* ✅ Sidebar Modal (FULL-SCREEN COVER FIX) */}
      <Modal
        visible={drawerOpen}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeDrawer}
      >
        <View style={styles.drawerRoot}>
          {/* Backdrop covers FULL screen */}
          <Pressable style={styles.drawerBackdrop} onPress={closeDrawer} />

          {/* Drawer panel */}
          <Animated.View style={[styles.drawer, { transform: [{ translateX: slideX }] }]}>
            {/* Drawer header */}
            <View style={styles.drawerHeader}>
              <Brand subtitle="" />
              <View style={{ height: spacing.md }} />
              <Text style={styles.drawerUser}>{userName}</Text>
              <Text style={styles.drawerRole}>Citizen</Text>
            </View>

            <View style={styles.drawerDivider} />

            {/* Drawer items */}
            <DrawerItem
              label="Missing person report"
              onPress={() => navFromDrawer(ROUTES.MissingPeople)}
            />
            <DrawerItem label="Nearby Shelter" onPress={() => navFromDrawer(ROUTES.Shelters)} />
            <DrawerItem
              label="Request Essential"
              onPress={() => navFromDrawer(ROUTES.Essentials)}
            />
            <DrawerItem
              label="Emergency contact"
              onPress={() => navFromDrawer(ROUTES.EmergencyContact)}
            />
            <DrawerItem label="Help" onPress={() => navFromDrawer(ROUTES.Help)} />
            <View style={{ flex: 1 }} />
            <Text style={styles.drawerFooter}>Version 1.0.0 © OCEANIX</Text>
          </Animated.View>
        </View>
      </Modal>

      {/* Main */}
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.topRow}>
          <Brand subtitle="Live Weather Dashboard" onPressLogo={openDrawer} />
          <View style={styles.userBadge}>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userSub}>Citizen</Text>
          </View>
        </View>

        {/* Chips */}
        <View style={{ height: spacing.md }} />
        <View style={styles.chipsRow}>
          <FlatList
            data={cities}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => `${item.name}:${item.latitude}:${item.longitude}`}
            contentContainerStyle={{ gap: spacing.sm }}
            renderItem={({ item }) => {
              const active = sameCity(activeCity, item);
              return (
                <Pressable
                  onPress={() => setActiveCity(item)}
                  onLongPress={() => onRemoveCity(item)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                    numberOfLines={1}
                  >
                    {item.name.split(",")[0]}
                  </Text>
                </Pressable>
              );
            }}
          />
          <Pressable onPress={() => setAddOpen(true)} style={styles.addChip}>
            <Text style={styles.addChipText}>+ Add</Text>
          </Pressable>
        </View>

        {/* Current Weather */}
        <View style={{ height: spacing.lg }} />
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>
              {weather?.resolvedName || activeCity?.name || "Location"}
            </Text>
            <Text style={styles.cardKicker}>
              {weather ? weatherCodeLabel(weather.current.weatherCode) : ""}
            </Text>
          </View>

          {loading ? (
            <View style={{ paddingVertical: spacing.lg, alignItems: "center" }}>
              <ActivityIndicator />
              <Text style={styles.mutedText}>Fetching live data…</Text>
            </View>
          ) : error ? (
            <View style={{ paddingVertical: spacing.lg }}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable
                onPress={() => activeCity && loadWeather(activeCity)}
                style={styles.retryBtn}
              >
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.currentRow}>
              <View style={styles.iconBadge}>
                <Text style={styles.iconText}>
                  {weatherIcon(weather.current.weatherCode, weather.current.isDay)}
                </Text>
              </View>

              <Text style={styles.temp}>{weather.current.temperatureC}°C</Text>

              <View style={{ flex: 1 }}>
                <Text style={styles.detailLine}>
                  Condition: {weatherCodeLabel(weather.current.weatherCode)}
                </Text>
                <Text style={styles.detailLine}>Wind: {weather.current.windSpeedKmh} km/h</Text>
                <Text style={styles.detailLine}>
                  Direction: {weather.current.windDirectionDeg}°
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Hourly */}
        <View style={{ height: spacing.lg }} />
        <Text style={styles.sectionTitle}>Hourly Forecast</Text>
        <View style={{ height: spacing.sm }} />

        <View style={styles.card}>
          {loading ? (
            <ActivityIndicator />
          ) : (
            <FlatList
              data={weather?.hourly ?? []}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(it) => it.time}
              contentContainerStyle={{ gap: spacing.sm }}
              renderItem={({ item }) => (
                <View style={styles.hourCard}>
                  <Text style={styles.hourTime}>{formatHour(item.time)}</Text>
                  <Text style={styles.hourIcon}>
                    {weatherIcon(item.weatherCode, weather?.current?.isDay)}
                  </Text>
                  <Text style={styles.hourTemp}>{item.temperatureC}°</Text>
                  <Text style={styles.hourPop}>{(item.precipitationProbPct ?? 0).toFixed(0)}%</Text>
                </View>
              )}
            />
          )}
        </View>

        {/* Current Details */}
        <View style={{ height: spacing.lg }} />
        <Text style={styles.sectionTitle}>Current Details</Text>
        <View style={{ height: spacing.sm }} />
        <View style={styles.card}>
          <Row
            label="Condition"
            value={weather ? weatherCodeLabel(weather.current.weatherCode) : "—"}
          />
          <Row label="Wind" value={weather ? `${weather.current.windSpeedKmh} km/h` : "—"} />
          <Row
            label="Day/Night"
            value={weather ? (weather.current.isDay ? "Day" : "Night") : "—"}
          />
          <Row
            label="Coordinates"
            value={
              activeCity
                ? `${activeCity.latitude.toFixed(3)}, ${activeCity.longitude.toFixed(3)}`
                : "—"
            }
          />
        </View>

        {/* Daily */}
        <View style={{ height: spacing.lg }} />
        <Text style={styles.sectionTitle}>Daily Forecast</Text>
        <View style={{ height: spacing.sm }} />
        <View style={styles.card}>
          {(weather?.daily ?? []).map((d: any, idx: number) => (
            <View key={`${d.date}:${idx}`} style={styles.dailyRow}>
              <Text style={styles.dailyDay}>{formatDay(d.date)}</Text>
              <View style={styles.dailyIconWrap}>
                <Text style={styles.dailyIcon}>{weatherIcon(d.weatherCode, true)}</Text>
              </View>
              <Text style={styles.dailyCond}>{weatherCodeLabel(d.weatherCode ?? 0)}</Text>
              <Text style={styles.dailyTemp}>
                {d.tempMaxC}° / {d.tempMinC}°
              </Text>
              <Text style={styles.dailyPop}>{(d.precipitationProbMaxPct ?? 0).toFixed(0)}%</Text>
            </View>
          ))}
        </View>

        {/* AQI */}
        <View style={{ height: spacing.lg }} />
        <Text style={styles.sectionTitle}>Air Quality</Text>
        <View style={{ height: spacing.sm }} />
        <View style={styles.card}>
          {weather?.air?.usAqi || weather?.air?.usAqi === 0 ? (
            <View style={styles.aqiRow}>
              <Text style={styles.aqiValue}>{Math.round(weather.air.usAqi)}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.aqiLabel}>{aqiInfo.label}</Text>
                <Text style={styles.mutedText}>US AQI based on live air-quality data.</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.mutedText}>Air quality data unavailable for this location.</Text>
          )}
        </View>

        <View style={{ height: spacing.xl }} />
      </ScrollView>

      {/* Add City Modal */}
      <Modal
        visible={addOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add City</Text>
            <Text style={styles.modalSub}>Type a city name (English). Example: “Chennai”.</Text>

            <View style={{ height: spacing.md }} />
            <TextInput
              value={cityQuery}
              onChangeText={setCityQuery}
              placeholder="Enter city"
              placeholderTextColor={colors.muted}
              style={styles.modalInput}
              autoCapitalize="words"
            />

            <View style={{ height: spacing.lg }} />
            <View style={styles.modalRow}>
              <Pressable
                onPress={() => setAddOpen(false)}
                style={[styles.modalBtn, styles.modalBtnSecondary]}
              >
                <Text style={styles.modalBtnSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={onAddCity}
                style={[styles.modalBtn, styles.modalBtnPrimary]}
                disabled={adding}
              >
                <Text style={styles.modalBtnPrimaryText}>{adding ? "Adding…" : "Add"}</Text>
              </Pressable>
            </View>

            <View style={{ height: spacing.sm }} />
            <Text style={styles.modalHint}>Tip: long-press a city chip to remove it.</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function DrawerItem({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.drawerItem, pressed && { opacity: 0.9 }]}
    >
      <Text style={styles.drawerItemText}>{label}</Text>
    </Pressable>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.xl, paddingBottom: spacing.xxl },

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
  userName: { fontSize: typography.body, fontWeight: "900", color: colors.text },
  userSub: { fontSize: typography.caption, color: colors.muted },

  chipsRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm as any },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    maxWidth: 160,
  },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.chipBg },
  chipText: { fontSize: typography.caption, color: colors.text, fontWeight: "800" },
  chipTextActive: { color: colors.primary },

  addChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.chipBg,
  },
  addChipText: { fontSize: typography.caption, color: colors.primary, fontWeight: "900" },

  sectionTitle: { fontSize: typography.h2, fontWeight: "900", color: colors.text },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.xl,
  },

  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm as any,
  },
  cardTitle: { flex: 1, fontSize: typography.h2, fontWeight: "900", color: colors.text },
  cardKicker: { fontSize: typography.caption, color: colors.muted, fontWeight: "800" },

  currentRow: { flexDirection: "row", alignItems: "center", gap: spacing.md as any },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: { fontSize: 22 },

  temp: { fontSize: 52, fontWeight: "900", color: colors.text },
  detailLine: { fontSize: typography.body, color: colors.muted, lineHeight: 20 },

  hourCard: {
    width: 96,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: spacing.md,
    backgroundColor: colors.bg,
    alignItems: "center",
  },
  hourTime: { fontSize: typography.caption, color: colors.muted, fontWeight: "800" },
  hourIcon: { marginTop: spacing.sm, fontSize: 18 },
  hourTemp: {
    marginTop: spacing.xs,
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.text,
  },
  hourPop: { marginTop: spacing.xs, fontSize: typography.caption, color: colors.muted },

  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: spacing.sm },
  rowLabel: { fontSize: typography.body, color: colors.muted, fontWeight: "700" },
  rowValue: { fontSize: typography.body, color: colors.text, fontWeight: "800" },

  dailyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dailyDay: { width: 70, fontSize: typography.body, color: colors.text, fontWeight: "900" },
  dailyIconWrap: {
    width: 30,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.sm,
  },
  dailyIcon: { fontSize: 16 },
  dailyCond: { flex: 1, fontSize: typography.caption, color: colors.muted, fontWeight: "800" },
  dailyTemp: {
    width: 90,
    textAlign: "right",
    fontSize: typography.body,
    color: colors.text,
    fontWeight: "800",
  },
  dailyPop: {
    width: 50,
    textAlign: "right",
    fontSize: typography.caption,
    color: colors.muted,
    fontWeight: "800",
  },

  aqiRow: { flexDirection: "row", alignItems: "center", gap: spacing.lg as any },
  aqiValue: { fontSize: 44, fontWeight: "900", color: colors.text },
  aqiLabel: { fontSize: typography.h2, fontWeight: "900", color: colors.text },

  mutedText: {
    marginTop: spacing.sm,
    fontSize: typography.caption,
    color: colors.muted,
    lineHeight: 18,
  },
  errorText: { fontSize: typography.body, color: colors.danger, fontWeight: "800" },
  retryBtn: {
    marginTop: spacing.md,
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  retryText: { color: colors.text, fontWeight: "800" },

  // ✅ Drawer (FULL-SCREEN COVER FIX)
  drawerRoot: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
  },
  drawerBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.32)",
  },
  drawer: {
    width: 300,
    height: "100%",
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.xl,
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,

    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 2, height: 0 },
    elevation: 10,
  },
  drawerHeader: { paddingBottom: spacing.lg },
  drawerUser: { fontSize: typography.h2, fontWeight: "900", color: colors.text },
  drawerRole: {
    marginTop: 2,
    fontSize: typography.caption,
    color: colors.muted,
    fontWeight: "800",
  },
  drawerDivider: { height: 1, backgroundColor: colors.border, marginBottom: spacing.md },

  drawerItem: { paddingVertical: spacing.md },
  drawerItemText: { fontSize: typography.body, fontWeight: "800", color: colors.text },

  drawerFooter: { paddingVertical: spacing.lg, fontSize: typography.caption, color: colors.muted },

  // Modal add city
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    padding: spacing.xl,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
  },
  modalTitle: { fontSize: typography.h2, fontWeight: "900", color: colors.text },
  modalSub: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    color: colors.muted,
    lineHeight: 20,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    fontSize: typography.body,
    backgroundColor: colors.bg,
  },
  modalRow: { flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm as any },
  modalBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
  },
  modalBtnSecondary: { borderColor: colors.border, backgroundColor: colors.surface },
  modalBtnSecondaryText: { color: colors.text, fontWeight: "900" },
  modalBtnPrimary: { borderColor: colors.primary, backgroundColor: colors.primary },
  modalBtnPrimaryText: { color: colors.onPrimary, fontWeight: "900" },
  modalHint: { fontSize: typography.caption, color: colors.muted, lineHeight: 18 },
});

import React from "react";
import { FlatList, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import Brand from "../../shared/components/Brand";
import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

const DUMMY_SHELTERS = [
  {
    id: "1",
    name: "District Relief Shelter - Chennai",
    address: "Anna Nagar, Chennai",
    capacity: 250,
    contact: "+91 98765 43210",
  },
  {
    id: "2",
    name: "Community Hall Shelter - Cuddalore",
    address: "Beach Road, Cuddalore",
    capacity: 180,
    contact: "+91 91234 56789",
  },
  {
    id: "3",
    name: "Cyclone Safety Shelter - Nagapattinam",
    address: "Velankanni Main Road",
    capacity: 300,
    contact: "+91 99887 77665",
  },
];

export default function SheltersScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={DUMMY_SHELTERS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <>
            <Brand subtitle="Nearby Shelter Directory" />
            <View style={{ height: spacing.xl }} />

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Emergency Shelter Access</Text>
              <Text style={styles.infoText}>
                This screen helps citizens identify official shelters, temporary relief centres, and
                safe accommodation points during flood, cyclone, and evacuation events.
              </Text>
            </View>

            <View style={{ height: spacing.lg }} />
            <Text style={styles.sectionTitle}>Available Shelters</Text>
            <View style={{ height: spacing.sm }} />
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.name}>{item.name}</Text>
              <View style={styles.capacityChip}>
                <Text style={styles.capacityText}>{item.capacity}</Text>
              </View>
            </View>

            <View style={{ height: spacing.sm }} />
            <Row icon="location-outline" text={item.address} />
            <Row icon="call-outline" text={item.contact} />
            <Row icon="home-outline" text={`Capacity: ${item.capacity} people`} />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function Row({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={16} color={colors.primary} />
      <Text style={styles.rowText}>{text}</Text>
    </View>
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

  sectionTitle: {
    fontSize: typography.h2,
    fontWeight: "900",
    color: colors.text,
  },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm as any,
    alignItems: "flex-start",
  },
  name: {
    flex: 1,
    fontSize: typography.h3,
    fontWeight: "900",
    color: colors.text,
  },
  capacityChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 999,
  },
  capacityText: {
    color: colors.primary,
    fontSize: typography.caption,
    fontWeight: "900",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm as any,
    marginBottom: spacing.sm,
  },
  rowText: {
    flex: 1,
    fontSize: typography.body,
    color: colors.muted,
  },
});

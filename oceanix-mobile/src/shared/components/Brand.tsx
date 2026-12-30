import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";
import { spacing } from "../theme/spacing";
import { typography } from "../theme/typography";

type Props = {
  subtitle?: string;
  onPressLogo?: () => void;
};

export default function Brand({ subtitle, onPressLogo }: Props) {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onPressLogo}
        disabled={!onPressLogo}
        style={({ pressed }) => [styles.logoRow, pressed && onPressLogo ? { opacity: 0.85 } : null]}
        hitSlop={10}
      >
        <Image source={require("../../../assets/branding/oceanix-logo.png")} style={styles.logo} />
        <Text style={styles.title}>OCEANIX</Text>
      </Pressable>

      {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "column" },
  logoRow: { flexDirection: "row", alignItems: "center" },
  logo: { width: 26, height: 26, marginRight: spacing.sm, resizeMode: "contain" },
  title: { fontSize: typography.h2, fontWeight: "900", color: colors.text, letterSpacing: 0.2 },
  subtitle: { marginTop: 2, fontSize: typography.caption, color: colors.muted, fontWeight: "700" },
});

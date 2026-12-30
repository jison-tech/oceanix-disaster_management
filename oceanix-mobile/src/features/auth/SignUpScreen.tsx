import React, { useMemo, useState } from "react";
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

import Brand from "../../shared/components/Brand";
import Input from "../../shared/components/Input";
import Button from "../../shared/components/Button";

import { colors } from "../../shared/theme/colors";
import { spacing } from "../../shared/theme/spacing";
import { typography } from "../../shared/theme/typography";

import { signUpWithEmail } from "./authService";
import { createCitizenUser, createVolunteerUserAndRequest } from "../profile/userService";

type AccountType = "citizen" | "volunteer";

const SKILL_OPTIONS = [
  "First Aid / Basic Medical",
  "Search & Rescue",
  "Evacuation Support",
  "Relief Distribution",
  "Shelter Management",
  "Crowd Management",
  "Logistics & Transport",
  "Communication & Coordination",
  "Counselling / Community Support",
  "Technical Support (IT/Maps/Data)",
];

const AVAILABILITY_OPTIONS = [
  "Full-time (daily)",
  "Part-time (weekdays)",
  "Weekends only",
  "On-call (anytime)",
  "Night shifts",
  "Emergency-only (major events)",
];

export default function SignUpScreen() {
  const [step, setStep] = useState<"choose" | "form">("choose");
  const [type, setType] = useState<AccountType>("citizen");

  // Common
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [stateName, setStateName] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Volunteer
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [availability, setAvailability] = useState<string>(AVAILABILITY_OPTIONS[2]);
  const [emgName, setEmgName] = useState("");
  const [emgPhone, setEmgPhone] = useState("");
  const [consent, setConsent] = useState(false);

  const [loading, setLoading] = useState(false);

  const headerTitle = useMemo(() => {
    if (step === "choose") return "Create Account";
    return type === "citizen" ? "Register as Citizen" : "Apply as Volunteer";
  }, [step, type]);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill],
    );
  };

  const validateCommon = () => {
    if (!fullName.trim()) return "Full name is required.";
    if (!email.trim()) return "Email is required.";
    if (!phone.trim()) return "Phone is required.";
    if (!city.trim()) return "City is required.";
    if (!district.trim()) return "District is required.";
    if (!stateName.trim()) return "State is required.";
    if (!password || password.length < 6) return "Password must be at least 6 characters.";
    if (password !== confirmPassword) return "Passwords do not match.";
    return null;
  };

  const validateVolunteer = () => {
    if (selectedSkills.length === 0) return "Select at least one skill.";
    if (!availability) return "Select availability.";
    if (!emgName.trim()) return "Emergency contact name is required.";
    if (!emgPhone.trim()) return "Emergency contact phone is required.";
    if (!consent) return "Consent is required to submit a volunteer request.";
    return null;
  };

  const onSubmit = async () => {
    const e1 = validateCommon();
    if (e1) return Alert.alert("Invalid details", e1);

    if (type === "volunteer") {
      const e2 = validateVolunteer();
      if (e2) return Alert.alert("Invalid volunteer details", e2);
    }

    try {
      setLoading(true);
      const cred = await signUpWithEmail(email.trim(), password);

      const location = { city: city.trim(), district: district.trim(), state: stateName.trim() };

      if (type === "citizen") {
        await createCitizenUser(cred.user.uid, {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          location,
        });
      } else {
        await createVolunteerUserAndRequest(cred.user.uid, {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          location,
          volunteer: {
            skills: selectedSkills,
            availability,
            emergencyContact: { name: emgName.trim(), phone: emgPhone.trim() },
            consent: true,
          },
        });

        Alert.alert(
          "Volunteer request submitted",
          "Your request is pending admin approval. You can sign in now, but access will remain limited until approval.",
        );
      }
    } catch (err: any) {
      Alert.alert("Sign up failed", err?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  if (step === "choose") {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Brand subtitle="OCEANIX • Disaster Response & Coordination" />
          <View style={{ height: spacing.lg }} />

          <View style={styles.card}>
            <Text style={styles.title}>{headerTitle}</Text>
            <Text style={styles.subtitle}>
              Choose how you want to register. Volunteer accounts require admin approval.
            </Text>

            <View style={{ height: spacing.lg }} />
            <Button
              title="Register as Citizen"
              onPress={() => {
                setType("citizen");
                setStep("form");
              }}
            />
            <View style={{ height: spacing.md }} />
            <Button
              title="Apply as Volunteer"
              variant="secondary"
              onPress={() => {
                setType("volunteer");
                setStep("form");
              }}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Brand subtitle="OCEANIX • Official-style onboarding" />

        <View style={{ height: spacing.lg }} />
        <View style={styles.card}>
          <Text style={styles.title}>{headerTitle}</Text>
          <Text style={styles.subtitle}>
            {type === "citizen"
              ? "Citizen registration enables reporting and access to shelters, alerts, and essentials."
              : "Volunteer registration submits a request for admin approval. Provide accurate details."}
          </Text>

          <View style={{ height: spacing.lg }} />
          <Text style={styles.section}>Basic Information</Text>
          <View style={{ height: spacing.md }} />
          <Input label="Full Name" value={fullName} onChangeText={setFullName} />
          <View style={{ height: spacing.md }} />
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <View style={{ height: spacing.md }} />
          <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

          <View style={{ height: spacing.lg }} />
          <Text style={styles.section}>Location</Text>
          <View style={{ height: spacing.md }} />
          <Input label="City" value={city} onChangeText={setCity} />
          <View style={{ height: spacing.md }} />
          <Input label="District" value={district} onChangeText={setDistrict} />
          <View style={{ height: spacing.md }} />
          <Input label="State" value={stateName} onChangeText={setStateName} />

          {type === "volunteer" && (
            <>
              <View style={{ height: spacing.lg }} />
              <Text style={styles.section}>Volunteer Details</Text>
              <Text style={styles.hint}>
                These are stored in Firebase under volunteerRequests for admin review.
              </Text>

              <View style={{ height: spacing.md }} />
              <Text style={styles.label}>Skills (select one or more)</Text>
              <View style={{ height: spacing.sm }} />
              <View style={styles.chipsWrap}>
                {SKILL_OPTIONS.map((s) => {
                  const active = selectedSkills.includes(s);
                  return (
                    <Text
                      key={s}
                      onPress={() => toggleSkill(s)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      {s}
                    </Text>
                  );
                })}
              </View>

              <View style={{ height: spacing.lg }} />
              <Text style={styles.label}>Availability</Text>
              <View style={{ height: spacing.sm }} />
              <View style={styles.chipsWrap}>
                {AVAILABILITY_OPTIONS.map((a) => {
                  const active = availability === a;
                  return (
                    <Text
                      key={a}
                      onPress={() => setAvailability(a)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      {a}
                    </Text>
                  );
                })}
              </View>

              <View style={{ height: spacing.lg }} />
              <Text style={styles.label}>Emergency Contact</Text>
              <View style={{ height: spacing.md }} />
              <Input label="Contact Name" value={emgName} onChangeText={setEmgName} />
              <View style={{ height: spacing.md }} />
              <Input
                label="Contact Phone"
                value={emgPhone}
                onChangeText={setEmgPhone}
                keyboardType="phone-pad"
              />

              <View style={{ height: spacing.lg }} />
              <Text
                style={[styles.consent, consent && styles.consentChecked]}
                onPress={() => setConsent((v) => !v)}
              >
                {consent ? "☑" : "☐"} I confirm the details are accurate and agree to verification &
                deployment rules.
              </Text>
            </>
          )}

          <View style={{ height: spacing.lg }} />
          <Text style={styles.section}>Security</Text>
          <View style={{ height: spacing.md }} />
          <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
          <View style={{ height: spacing.md }} />
          <Input
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <View style={{ height: spacing.lg }} />
          <Button
            title={
              loading
                ? "Submitting..."
                : type === "volunteer"
                  ? "Submit Volunteer Request"
                  : "Create Account"
            }
            onPress={onSubmit}
            disabled={loading}
            loading={loading}
          />

          <View style={{ height: spacing.md }} />
          <Button title="Back" variant="secondary" onPress={() => setStep("choose")} />
        </View>

        <View style={{ height: spacing.xl }} />
        <Text style={styles.footerNote}>
          OCEANIX is designed for structured disaster response workflows. Provide accurate
          information.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: spacing.xl },
  scroll: { padding: spacing.xl, paddingBottom: spacing.xxl },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.xl,
  },
  title: { fontSize: typography.h1, fontWeight: "900", color: colors.text },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: typography.body,
    color: colors.muted,
    lineHeight: 20,
  },

  section: { fontSize: typography.h2, fontWeight: "900", color: colors.text },
  hint: {
    marginTop: spacing.xs,
    color: colors.muted,
    fontSize: typography.caption,
    lineHeight: 18,
  },
  label: { color: colors.muted, fontSize: typography.caption, fontWeight: "800" },

  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm as any },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBg,
    color: colors.text,
    fontSize: typography.caption,
    overflow: "hidden",
  },
  chipActive: { borderColor: colors.primary, backgroundColor: "#FFFFFF" },

  consent: { color: colors.muted, fontSize: typography.caption, lineHeight: 18 },
  consentChecked: { color: colors.text },

  footerNote: {
    color: colors.muted,
    fontSize: typography.caption,
    textAlign: "center",
    lineHeight: 18,
  },
});

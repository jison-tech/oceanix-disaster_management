import React, { useMemo, useState } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";

import { useAuth } from "../context/AuthContext";
import AuthStack from "../navigation/AuthStack";
import CitizenTabs from "../navigation/CitizenTabs";
import VolunteerStack from "../navigation/VolunteerStack";

import IntroScreen from "../screens/intro/IntroScreen";

export type RootStackParamList = {
  Intro: undefined;
  Auth: undefined;
  Citizen: undefined;
  Volunteer: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const CenterLoading = () => (
  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
    <ActivityIndicator size="large" />
  </View>
);

export default function RootNavigator() {
  const { user, role, authLoading } = useAuth();
  const [introDone, setIntroDone] = useState(false);

  const target = useMemo(() => {
    if (!user) return "Auth";
    if (role === "volunteer") return "Volunteer";
    return "Citizen";
  }, [user, role]);

  // Intro MUST show first always
  if (!introDone) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Intro">
          {() => <IntroScreen onDone={() => setIntroDone(true)} />}
        </Stack.Screen>
      </Stack.Navigator>
    );
  }

  // After intro: wait for auth bootstrap
  if (authLoading) {
    return <CenterLoading />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {target === "Auth" && <Stack.Screen name="Auth" component={AuthStack} />}
      {target === "Citizen" && <Stack.Screen name="Citizen" component={CitizenTabs} />}
      {target === "Volunteer" && <Stack.Screen name="Volunteer" component={VolunteerStack} />}
    </Stack.Navigator>
  );
}
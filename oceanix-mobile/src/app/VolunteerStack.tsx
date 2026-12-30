import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../features/auth/AuthContext";

import VolunteerHomeScreen from "../features/volunteer/VolunteerHomeScreen";
import VolunteerPendingScreen from "../features/volunteer/VolunteerPendingScreen";

const Stack = createNativeStackNavigator();

export default function VolunteerStack() {
  const { profile, authLoading } = useAuth();

  if (authLoading) return null;

  const status = profile?.volunteerStatus;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {status === "approved" ? (
        <Stack.Screen name="VolunteerHome" component={VolunteerHomeScreen} />
      ) : (
        <Stack.Screen name="VolunteerPending" component={VolunteerPendingScreen} />
      )}
    </Stack.Navigator>
  );
}

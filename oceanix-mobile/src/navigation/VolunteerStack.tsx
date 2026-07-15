import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";

import VolunteerHomeScreen from "../screens/volunteer/VolunteerHomeScreen";
import VolunteerPendingScreen from "../screens/volunteer/VolunteerPendingScreen";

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
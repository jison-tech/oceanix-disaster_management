import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ROUTES } from "./routes";
import CitizenTabs from "./CitizenTabs";

import MissingPeopleScreen from "../features/missing-people/MissingPeopleScreen";
import SheltersScreen from "../features/shelters/SheltersScreen";
import EssentialsScreen from "../features/essentials/EssentialsScreen";
import EmergencyContactScreen from "../features/emergency-contacts/EmergencyContactScreen";
import HelpScreen from "../features/help/HelpScreen";

const Stack = createNativeStackNavigator();

export default function CitizenStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.CitizenTabs} component={CitizenTabs} />
      <Stack.Screen name={ROUTES.MissingPeople} component={MissingPeopleScreen} />
      <Stack.Screen name={ROUTES.Shelters} component={SheltersScreen} />
      <Stack.Screen name={ROUTES.Essentials} component={EssentialsScreen} />
      <Stack.Screen name={ROUTES.EmergencyContact} component={EmergencyContactScreen} />
      <Stack.Screen name={ROUTES.Help} component={HelpScreen} />
    </Stack.Navigator>
  );
}

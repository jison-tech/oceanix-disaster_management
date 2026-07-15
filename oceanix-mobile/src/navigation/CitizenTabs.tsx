import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ROUTES } from "../app/routes";
import CitizenTabs from "./CitizenTabs";

import MissingPeopleScreen from "../screens/citizen/MissingPeopleScreen";
import SheltersScreen from "../screens/citizen/SheltersScreen";
import EssentialsScreen from "../screens/citizen/EssentialsScreen";
import EmergencyContactScreen from "../screens/citizen/EmergencyContactScreen";
import HelpScreen from "../screens/citizen/HelpScreen";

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
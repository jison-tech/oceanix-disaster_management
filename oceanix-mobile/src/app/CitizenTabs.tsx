import React from "react";
import { StyleSheet, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { ROUTES } from "./routes";
import HomeScreen from "../features/weather/HomeScreen";
import ReportsScreen from "../features/reports/ReportsScreen";
import AlertsScreen from "../features/reports/AlertsScreen";
import SearchScreen from "../features/search/SearchScreen";
import ProfileScreen from "../features/profile/ProfileScreen";
import { colors } from "../shared/theme/colors";

const Tab = createBottomTabNavigator();

type IconName = keyof typeof Ionicons.glyphMap;

function tabIcon(name: IconName) {
  return function TabIcon({ color, size }: { color: string; size: number }) {
    return <Ionicons name={name} size={size} color={color} />;
  };
}

function AlertIcon() {
  return (
    <View style={styles.alertButton}>
      <Ionicons name="alert" size={30} color={colors.onDanger} />
    </View>
  );
}

export default function CitizenTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tab.Screen
        name={ROUTES.Home}
        component={HomeScreen}
        options={{ tabBarIcon: tabIcon("home-outline") }}
      />
      <Tab.Screen
        name={ROUTES.Reports}
        component={ReportsScreen}
        options={{ tabBarIcon: tabIcon("document-text-outline") }}
      />
      <Tab.Screen
        name={ROUTES.Alerts}
        component={AlertsScreen}
        options={{ tabBarLabel: "Alert", tabBarIcon: AlertIcon }}
      />
      <Tab.Screen
        name={ROUTES.Search}
        component={SearchScreen}
        options={{ tabBarIcon: tabIcon("search-outline") }}
      />
      <Tab.Screen
        name={ROUTES.Profile}
        component={ProfileScreen}
        options={{ tabBarIcon: tabIcon("person-outline") }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  alertButton: {
    width: 58,
    height: 58,
    marginTop: -26,
    borderRadius: 29,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
});

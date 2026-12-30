import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { AuthProvider } from "../features/auth/AuthContext";
import RootNavigator from "./RootNavigator";

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

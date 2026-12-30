import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AboutScreen from "../features/auth/AboutScreen";
import SignInScreen from "../features/auth/SignInScreen";
import SignUpScreen from "../features/auth/SignUpScreen";

export type AuthStackParamList = {
  About: undefined;
  SignIn: undefined;
  SignUp: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  return (
    <Stack.Navigator
      initialRouteName="About"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  );
}

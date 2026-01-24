import { useColorScheme } from "@/hooks/use-color-scheme";
import { AuthProvider, useAuth } from "@/providers/AuthProvider";
import "react-native-reanimated";
import "./global.css";

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { PortalHost } from "@rn-primitives/portal";
import { Stack, useRouter, useSegments } from "expo-router";
import type { User } from "firebase/auth";
import React, { useEffect } from "react";
import { ActivityIndicator, StatusBar, View } from "react-native";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

function RootNavigator() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return <NavigatorContent user={user} />;
}

type NavigatorContentProps = {
  user: User | null;
};

function NavigatorContent({ user }: NavigatorContentProps) {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const firstSegment = segments[0] ?? "";
    const inAuthFlow = firstSegment === "login" || firstSegment === "signup";

    if (!user && !inAuthFlow) {
      router.replace("/login");
    } else if (user && inAuthFlow) {
      router.replace("/(tabs)");
    }
  }, [segments, user, router]);

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
      </Stack>

      <StatusBar barStyle="default" />
      <PortalHost />
    </ThemeProvider>
  );
}

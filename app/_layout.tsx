import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../theme/colors";
import { restoreSession, AuthUser } from "../src/services/api";

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const segments = useSegments();
  useEffect(() => { restoreSession().then(setUser).finally(() => setReady(true)); }, []);
  useEffect(() => {
    if (!ready) return;
    const group = segments[0];
    if (user && (group === "(auth)" || group === undefined)) router.replace(user.role === "ADMIN" ? "/(admin)/dashboard" : "/(student)/(tabs)/home");
    else if (!user && (group === "(student)" || group === "(admin)")) router.replace("/(auth)/login");
  }, [ready, user, segments]);
  return (
    <>
      <StatusBar style="dark" />
      {ready ? <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} /> : <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}><ActivityIndicator color={colors.navy} /></View>}
    </>
  );
}

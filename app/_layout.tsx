import { signOut } from "@aws-amplify/auth";
import { Amplify } from "aws-amplify";
import awsExports from "../aws-exports";

import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { isLoggedIn } from "./auth";

// Configure Amplify ONCE
Amplify.configure(awsExports);

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    async function initAuth() {
      // 🔴 FORCE SIGN OUT AND WAIT FOR IT (TESTING ONLY)
      await signOut();

      // 🔍 NOW check auth state
      const result = await isLoggedIn();
      setLoggedIn(result);
      setReady(true);
    }

    initAuth();
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack>
      {!loggedIn ? (
        <Stack.Screen name="index" options={{ headerShown: false }} />
      ) : (
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      )}
    </Stack>
  );
}

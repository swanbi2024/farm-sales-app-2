import { Stack } from "expo-router";

export default function FarmsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ title: "My Farms" }}
      />
      <Stack.Screen
        name="[id]"
        options={{ title: "Farm Detail" }}
      />
    </Stack>
  );
}

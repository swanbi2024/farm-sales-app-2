import { Stack } from "expo-router";
import AppHeader from "../../../components/AppHeader";

export default function FarmsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,           // ✅ REQUIRED
        header: () => <AppHeader title="Farms" />, // ✅ REQUIRED
      }}
    />
  );
}

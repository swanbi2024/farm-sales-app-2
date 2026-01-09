import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function AppHeader({ title }: { title: string }) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Back */}
      <Pressable onPress={() => router.back()}>
        <Text style={styles.icon}>←</Text>
      </Pressable>

      {/* Title */}
      <Text style={styles.title}>{title}</Text>

      {/* Home (Main Menu) */}
      <Pressable
        onPress={() => router.replace({ pathname: "/farms" })}
      >
        <Text style={styles.icon}>🏠</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
  icon: {
    fontSize: 22,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
});

import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { authFetch } from "../../lib/authFetch";
const API_BASE_URL =
  "https://9bi9x46wyl.execute-api.us-east-1.amazonaws.com/prod";

type Farm = {
  farmId: string;
  name: string;
};
const today = new Date().toISOString().split("T")[0];
export default function CreateVisitScreen() {
  const router = useRouter();

  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [visitDate, setVisitDate] = useState(today);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchFarms = async () => {
    try {
      const response = await authFetch(`${API_BASE_URL}/farms`);
      const data = await response.json();
      setFarms(data);
    } catch (err) {
      console.error("Failed to load farms:", err);
    }
  };

  useEffect(() => {
    fetchFarms();
  }, []);

  const handleSave = async () => {
    setError("");

    if (!selectedFarm || !visitDate) {
      setError("Farm and visit date are required");
      return;
    }

    try {
      setLoading(true);

      const response = await authFetch(`${API_BASE_URL}/visits`, {
        method: "POST",
        body: JSON.stringify({
          farmId: selectedFarm.farmId,
          farmName: selectedFarm.name,
          visitDate,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create visit");
      }

      router.replace("/farms"); // back to Main Menu
    } catch (err) {
      console.error("Create visit error:", err);
      setError("Failed to create visit");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Visit</Text>

      <Text style={styles.label}>Select Farm</Text>
      {farms.length === 0 ? (
        <Text>Loading farms...</Text>
      ) : (
        <FlatList
          data={farms}
          keyExtractor={(item) => item.farmId}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.farmItem,
                selectedFarm?.farmId === item.farmId &&
                  styles.farmSelected,
              ]}
              onPress={() => setSelectedFarm(item)}
            >
              <Text>{item.name}</Text>
            </Pressable>
          )}
        />
      )}

      <Text style={styles.label}>Visit Date</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-MM-DD"
        value={visitDate}
        onChangeText={setVisitDate}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={styles.saveButton}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.saveText}>
          {loading ? "Saving..." : "Save Visit"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
  label: {
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 6,
  },
  farmItem: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 6,
    marginBottom: 8,
  },
  farmSelected: {
    backgroundColor: "#e6ffe6",
    borderColor: "green",
  },
  saveButton: {
    backgroundColor: "green",
    padding: 14,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 20,
  },
  saveText: {
    color: "#fff",
    fontWeight: "600",
  },
  error: {
    color: "red",
    marginTop: 10,
  },
});

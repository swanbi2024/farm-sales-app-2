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

type ShareMethod = "In Person" | "Phone" | "Email";

export default function CreateRecordScreen() {
  const router = useRouter();

  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [recordDate, setRecordDate] = useState("2026-01-15");
  const [notes, setNotes] = useState("");
  const [method, setMethod] = useState<ShareMethod>("In Person");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load farms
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

    if (!selectedFarm || !recordDate || !notes) {
      setError("Farm, date, and notes are required");
      return;
    }

    try {
      setLoading(true);

      const response = await authFetch(`${API_BASE_URL}/records`, {
        method: "POST",
        body: JSON.stringify({
          farmId: selectedFarm.farmId,
          farmName: selectedFarm.name,
          recordDate,
          method,
          notes,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create record");
      }

      // Success → back to Main Menu
      router.replace("/farms");
    } catch (err) {
      console.error("Create record error:", err);
      setError("Failed to create record");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Record</Text>

      {/* Select Farm */}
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

      {/* Record Date */}
      <Text style={styles.label}>Record Date</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-MM-DD"
        value={recordDate}
        onChangeText={setRecordDate}
      />

      {/* Share Method */}
      <Text style={styles.label}>Shared Via</Text>
      <View style={styles.methodRow}>
        {["In Person", "Phone", "Email"].map((m) => (
          <Pressable
            key={m}
            style={[
              styles.methodButton,
              method === m && styles.methodSelected,
            ]}
            onPress={() => setMethod(m as ShareMethod)}
          >
            <Text
              style={[
                styles.methodText,
                method === m && styles.methodTextSelected,
              ]}
            >
              {m}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Notes */}
      <Text style={styles.label}>Evaluation / Notes</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Milk production, cow condition, comments..."
        value={notes}
        onChangeText={setNotes}
        multiline
        numberOfLines={4}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Save Button */}
      <Pressable
        style={[
          styles.saveButton,
          loading && styles.saveButtonDisabled,
        ]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.saveText}>
          {loading ? "Saving..." : "Save Record"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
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
  textArea: {
    height: 100,
    textAlignVertical: "top",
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
  methodRow: {
    flexDirection: "row",
    marginBottom: 10,
  },
  methodButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  methodSelected: {
    backgroundColor: "#e6f0ff",
    borderColor: "#4a90e2",
  },
  methodText: {
    fontSize: 14,
  },
  methodTextSelected: {
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "green",
    padding: 14,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonDisabled: {
    opacity: 0.6,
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

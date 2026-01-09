import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { authFetch } from "../../lib/authFetch";
const API_BASE_URL =
  "https://9bi9x46wyl.execute-api.us-east-1.amazonaws.com/prod";

const today = new Date().toISOString().split("T")[0];
export default function CreateTaskScreen() {
  const router = useRouter();

  const [taskDate, setTaskDate] = useState(today);
  const [details, setDetails] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">(
    "MEDIUM"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setError("");

    if (!taskDate || !details) {
      setError("Task date and details are required");
      return;
    }

    try {
      setLoading(true);

      const response = await authFetch(`${API_BASE_URL}/tasks`, {
        method: "POST",
        body: JSON.stringify({
          taskDate,
          details,
          priority,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create task");
      }

      // Go back to task list
      router.replace("/tasks");
    } catch (err) {
      console.error("Create task error:", err);
      setError("Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create New Task</Text>

      {/* Task Date */}
      <Text style={styles.label}>Task Date</Text>
      <TextInput
        style={styles.input}
        value={taskDate}
        onChangeText={setTaskDate}
        placeholder="YYYY-MM-DD"
      />

      {/* Task Details */}
      <Text style={styles.label}>Task Details</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Write your task here..."
        value={details}
        onChangeText={setDetails}
        multiline
        numberOfLines={4}
      />

      {/* Priority */}
      <Text style={styles.label}>Priority</Text>
      <View style={styles.priorityRow}>
        {["LOW", "MEDIUM", "HIGH"].map((p) => (
          <Pressable
            key={p}
            style={[
              styles.priorityButton,
              priority === p && styles.prioritySelected,
            ]}
            onPress={() => setPriority(p as any)}
          >
            <Text
              style={[
                styles.priorityText,
                priority === p && styles.priorityTextSelected,
              ]}
            >
              {p}
            </Text>
          </Pressable>
        ))}
      </View>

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
        <Text style={styles.saveButtonText}>
          {loading ? "Saving..." : "Save Task"}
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
    fontSize: 14,
    marginBottom: 6,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 6,
    marginBottom: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  priorityRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  priorityButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginRight: 10,
  },
  prioritySelected: {
    backgroundColor: "#ffe066",
    borderColor: "#e0b800",
  },
  priorityText: {
    fontWeight: "500",
  },
  priorityTextSelected: {
    fontWeight: "700",
  },
  saveButton: {
    backgroundColor: "green",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  error: {
    color: "red",
    marginBottom: 10,
  },
});

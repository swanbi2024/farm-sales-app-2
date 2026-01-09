import { useEffect, useState } from "react";
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { authFetch } from "../../lib/authFetch";

const API_BASE_URL =
  "https://9bi9x46wyl.execute-api.us-east-1.amazonaws.com/prod";

type TaskStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

type Task = {
  taskId: string;
  taskDate: string;
  details: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  createdAt: string;
  status?: TaskStatus;
};

const STATUS_OPTIONS: TaskStatus[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
];

export default function UpdateTasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ------------------------
  // FETCH TASKS
  // ------------------------
  const fetchTasks = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await authFetch(
        `${API_BASE_URL}/tasks`
      );

      if (!response.ok) {
        throw new Error("Fetch failed");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ------------------------
  // UPDATE STATUS
  // ------------------------
  const updateStatus = async (
    taskId: string,
    status: TaskStatus
  ) => {
    // 🔍 DEBUG — DO NOT REMOVE YET
    console.log("Updating task:", taskId, status);

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) =>
        t.taskId === taskId ? { ...t, status } : t
      )
    );

    try {
      const response = await authFetch(
        `${API_BASE_URL}/tasks/${taskId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error("Update failed");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to update task status");

      // Roll back by refetching true state
      fetchTasks();
    }
  };

  // ------------------------
  // RENDER
  // ------------------------
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Update My Tasks</Text>

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.taskId}
        refreshing={loading}
        onRefresh={fetchTasks}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.date}>{item.taskDate}</Text>
            <Text style={styles.details}>{item.details}</Text>
            <Text style={styles.priority}>
              Priority: {item.priority}
            </Text>

            <View style={styles.statusRow}>
              {STATUS_OPTIONS.map((s) => (
                <Pressable
                  key={s}
                  style={[
                    styles.statusButton,
                    item.status === s &&
                      styles.statusSelected,
                  ]}
                  onPress={() =>
                    updateStatus(item.taskId, s)
                  }
                >
                  <Text
                    style={
                      item.status === s
                        ? styles.statusTextSelected
                        : undefined
                    }
                  >
                    {s.replace("_", " ")}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.empty}>
              No tasks found.
            </Text>
          ) : null
        }
      />
    </View>
  );
}

// ------------------------
// STYLES
// ------------------------
const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
  },
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
  },
  date: {
    fontWeight: "600",
    marginBottom: 4,
  },
  details: {
    marginBottom: 6,
  },
  priority: {
    fontStyle: "italic",
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  statusButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  statusSelected: {
    backgroundColor: "#c7f5d9",
  },
  statusTextSelected: {
    fontWeight: "700",
  },
  empty: {
    marginTop: 20,
    color: "#666",
  },
  error: {
    color: "red",
    marginBottom: 10,
  },
});

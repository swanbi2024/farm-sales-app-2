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

type Task = {
  taskId: string;
  taskDate: string;
  details: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  createdAt: string;
};

type FilterMode = "ALL" | "DATE" | "PRIORITY" | "STATUS";

export default function ViewTaskScreen() {
  const router = useRouter();

  const [filterMode, setFilterMode] = useState<FilterMode>("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [priority, setPriority] =
    useState<"LOW" | "MEDIUM" | "HIGH" | "">("");
  const [status, setStatus] =
    useState<"NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "">("");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ------------------------
  // FETCH TASKS (READ ONLY)
  // ------------------------
  const fetchTasks = async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (filterMode === "DATE") {
        if (startDate) params.append("startDate", startDate);
        if (endDate) params.append("endDate", endDate);
      }

      if (filterMode === "PRIORITY" && priority) {
        params.append("priority", priority);
      }

      const url =
        params.toString().length > 0
          ? `${API_BASE_URL}/tasks?${params.toString()}`
          : `${API_BASE_URL}/tasks`;

      const response = await authFetch(url);
      if (!response.ok) throw new Error("Fetch failed");

      const data = await response.json();

      let filtered = data;

      if (filterMode === "STATUS" && status) {
        filtered = filtered.filter(
          (t: Task) => t.status === status
        );
      }

      setTasks(filtered);
    } catch (err) {
      console.error(err);
      setError("Failed to load tasks");
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ------------------------
  // HEADER
  // ------------------------
  const Header = (
    <View style={styles.header}>
      <Text style={styles.title}>My Tasks</Text>

      <Pressable onPress={() => router.push("/tasks/create")}>
        <Text style={styles.createLink}>+ Create New Task</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Filter Options</Text>

      <View style={styles.row}>
        {["ALL", "DATE", "PRIORITY", "STATUS"].map((mode) => (
          <Pressable
            key={mode}
            style={[
              styles.filterButton,
              filterMode === mode && styles.filterSelected,
            ]}
            onPress={() => {
              setFilterMode(mode as FilterMode);

              if (mode === "ALL") {
                setStartDate("");
                setEndDate("");
                setPriority("");
                setStatus("");
              }
            }}
          >
            <Text
              style={
                filterMode === mode
                  ? styles.filterTextSelected
                  : undefined
              }
            >
              {mode === "ALL"
                ? "See All"
                : mode === "DATE"
                ? "By Date"
                : mode === "PRIORITY"
                ? "By Priority"
                : "By Status"}
            </Text>
          </Pressable>
        ))}
      </View>

      {filterMode === "DATE" && (
        <View style={styles.row}>
          <TextInput
            style={styles.input}
            placeholder="Start YYYY-MM-DD"
            value={startDate}
            onChangeText={setStartDate}
          />
          <TextInput
            style={styles.input}
            placeholder="End YYYY-MM-DD"
            value={endDate}
            onChangeText={setEndDate}
          />
        </View>
      )}

      {filterMode === "PRIORITY" && (
        <View style={styles.row}>
          {["LOW", "MEDIUM", "HIGH"].map((p) => (
            <Pressable
              key={p}
              style={[
                styles.priorityButton,
                priority === p && styles.prioritySelected,
              ]}
              onPress={() =>
                setPriority(priority === p ? "" : (p as any))
              }
            >
              <Text
                style={
                  priority === p
                    ? styles.priorityTextSelected
                    : undefined
                }
              >
                {p}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {filterMode === "STATUS" && (
        <View style={styles.row}>
          {["NOT_STARTED", "IN_PROGRESS", "COMPLETED"].map((s) => (
            <Pressable
              key={s}
              style={[
                styles.statusButton,
                status === s && styles.statusSelected,
              ]}
              onPress={() =>
                setStatus(status === s ? "" : (s as any))
              }
            >
              <Text
                style={
                  status === s
                    ? styles.statusTextSelected
                    : undefined
                }
              >
                {s.replace("_", " ")}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      <Pressable
        style={styles.submitButton}
        onPress={fetchTasks}
        disabled={loading}
      >
        <Text style={styles.submitText}>
          {loading ? "Loading..." : "Submit"}
        </Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );

  // ------------------------
  // RENDER
  // ------------------------
  return (
    <FlatList
      data={tasks}
      keyExtractor={(item) => item.taskId}
      ListHeaderComponent={Header}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <View style={styles.taskCard}>
          <View style={styles.taskTextBlock}>
            <Text style={styles.taskDate}>{item.taskDate}</Text>

            <Text style={styles.taskDetails}>{item.details}</Text>

            <Text style={styles.taskPriority}>
              Priority: {item.priority}
            </Text>

            <Text
              style={[
                styles.status,
                item.status === "NOT_STARTED" &&
                  styles.statusNotStarted,
                item.status === "IN_PROGRESS" &&
                  styles.statusInProgress,
                item.status === "COMPLETED" &&
                  styles.statusCompleted,
              ]}
            >
              Status: {item.status.replace("_", " ")}
            </Text>
          </View>
        </View>
      )}
      ListEmptyComponent={() =>
        !loading ? (
          <Text style={styles.noData}>No tasks found.</Text>
        ) : null
      }
    />
  );
}

// ------------------------
// STYLES
// ------------------------
const styles = StyleSheet.create({
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 6,
  },
  createLink: {
    color: "green",
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginRight: 8,
  },
  filterButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginRight: 8,
  },
  filterSelected: {
    backgroundColor: "#c7f5d9",
  },
  filterTextSelected: {
    fontWeight: "700",
  },
  priorityButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginRight: 8,
  },
  prioritySelected: {
    backgroundColor: "#ffe066",
  },
  priorityTextSelected: {
    fontWeight: "700",
  },
  statusButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginRight: 8,
  },
  statusSelected: {
    backgroundColor: "#e0e7ff",
  },
  statusTextSelected: {
    fontWeight: "700",
  },
  submitButton: {
    backgroundColor: "green",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 12,
  },
  submitText: {
    color: "#fff",
    fontWeight: "600",
  },
  taskCard: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
  },
  taskTextBlock: {
    flex: 1,
  },
  taskDate: {
    fontWeight: "600",
    marginBottom: 4,
  },
  taskDetails: {
    marginBottom: 4,
  },
  taskPriority: {
    fontStyle: "italic",
  },
  status: {
    marginTop: 4,
    fontWeight: "600",
  },
  statusNotStarted: {
    color: "#6b7280",
  },
  statusInProgress: {
    color: "#f59e0b",
  },
  statusCompleted: {
    color: "#16a34a",
  },
  noData: {
    marginTop: 20,
    color: "#666",
  },
  error: {
    color: "red",
    marginTop: 10,
  },
});

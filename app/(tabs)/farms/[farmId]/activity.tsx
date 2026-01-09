import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const METHODS = ["onsite", "phone", "online"];
const PRIORITIES = ["low", "medium", "high"];
const API_BASE_URL =
  "https://9bi9x46wyl.execute-api.us-east-1.amazonaws.com/prod";

export default function FarmActivityScreen() {
  const { farmId } = useLocalSearchParams<{ farmId: string }>();
  const router = useRouter();

  // ----------------------------
  // Farm context (read-only)
  // ----------------------------
  const [farmName, setFarmName] = useState<string>("");

  useEffect(() => {
    if (!farmId) return;

    const loadFarm = async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/farms/${farmId}`
        );
        const data = await res.json();
        setFarmName(data.name);
      } catch (err) {
        console.error("Failed to load farm", err);
      }
    };

    loadFarm();
  }, [farmId]);

  // ----------------------------
  // Farm Visit
  // ----------------------------
  const [visitDate, setVisitDate] = useState("");
  const [visitMethod, setVisitMethod] =
    useState("onsite");

  // ----------------------------
  // Record Evaluation
  // ----------------------------
  const [evaluationDate, setEvaluationDate] =
    useState("");
  const [evaluationMethod, setEvaluationMethod] =
    useState("onsite");

  // ----------------------------
  // Task
  // ----------------------------
  const [taskDate, setTaskDate] = useState("");
  const [taskNote, setTaskNote] = useState("");
  const [taskPriority, setTaskPriority] =
    useState("medium");

  // ----------------------------
  // Save (frontend only)
  // ----------------------------
  const handleSave = () => {
    if (
      !visitDate &&
      !evaluationDate &&
      !taskNote
    ) {
      Alert.alert(
        "Nothing to save",
        "Please enter at least one activity."
      );
      return;
    }

    // This shape matches future DynamoDB design
    console.log({
      farmId,
      visit: visitDate
        ? {
            date: visitDate,
            method: visitMethod,
          }
        : null,
      recordEvaluation: evaluationDate
        ? {
            date: evaluationDate,
            method: evaluationMethod,
          }
        : null,
      task: taskNote
        ? {
            date: taskDate,
            note: taskNote,
            priority: taskPriority,
          }
        : null,
    });

    Alert.alert("Saved", "Activity recorded.");
    router.back();
  };

  // ----------------------------
  // UI
  // ----------------------------
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>
        Add Activity
      </Text>

      {/* FARM CONTEXT */}
      <View style={styles.farmBox}>
        <Text style={styles.farmName}>
          Farm: {farmName || "Loading..."}
        </Text>
        <Text style={styles.farmId}>
          ID: {farmId}
        </Text>
      </View>

      {/* ================= FARM VISIT ================= */}
      <Text style={styles.sectionTitle}>
        Farm Visit
      </Text>

      <TextInput
        placeholder="Visit date (YYYY-MM-DD)"
        value={visitDate}
        onChangeText={setVisitDate}
        style={styles.input}
      />

      <View style={styles.row}>
        {METHODS.map((m) => (
          <Pressable
            key={m}
            onPress={() => setVisitMethod(m)}
          >
            <Text
              style={[
                styles.choice,
                visitMethod === m &&
                  styles.choiceActive,
              ]}
            >
              {m}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* ================= RECORD EVALUATION ================= */}
      <Text style={styles.sectionTitle}>
        Record Evaluation (optional)
      </Text>

      <TextInput
        placeholder="Evaluation date (YYYY-MM-DD)"
        value={evaluationDate}
        onChangeText={setEvaluationDate}
        style={styles.input}
      />

      <View style={styles.row}>
        {METHODS.map((m) => (
          <Pressable
            key={m}
            onPress={() =>
              setEvaluationMethod(m)
            }
          >
            <Text
              style={[
                styles.choice,
                evaluationMethod === m &&
                  styles.choiceActive,
              ]}
            >
              {m}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* ================= TASK ================= */}
      <Text style={styles.sectionTitle}>
        Task (optional)
      </Text>

      <TextInput
        placeholder="Task date (YYYY-MM-DD)"
        value={taskDate}
        onChangeText={setTaskDate}
        style={styles.input}
      />

      <TextInput
        placeholder="Task notes"
        value={taskNote}
        onChangeText={setTaskNote}
        style={[
          styles.input,
          { height: 80 },
        ]}
        multiline
      />

      <View style={styles.row}>
        {PRIORITIES.map((p) => (
          <Pressable
            key={p}
            onPress={() =>
              setTaskPriority(p)
            }
          >
            <Text
              style={[
                styles.choice,
                taskPriority === p &&
                  styles.choiceActive,
              ]}
            >
              {p}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* ================= SAVE ================= */}
      <Pressable onPress={handleSave}>
        <Text style={styles.saveBtn}>
          Save Activity
        </Text>
      </Pressable>
    </ScrollView>
  );
}

// ----------------------------
// Styles
// ----------------------------
const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  farmBox: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
  },
  farmName: {
    fontWeight: "600",
  },
  farmId: {
    fontSize: 12,
    color: "#666",
  },
  sectionTitle: {
    marginTop: 20,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginTop: 8,
    borderRadius: 4,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  choice: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 4,
  },
  choiceActive: {
    backgroundColor: "#ddd",
  },
  saveBtn: {
    marginTop: 30,
    fontSize: 18,
    color: "green",
    textAlign: "center",
  },
});

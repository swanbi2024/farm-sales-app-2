import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";

const API_BASE_URL =
  "https://8b0hacn560.execute-api.us-east-1.amazonaws.com/prod";

const VISIT_METHODS = ["onsite", "phone", "email"];

export default function FarmDetailScreen() {
  const { farmId } = useLocalSearchParams<{ farmId: string }>();
  const router = useRouter();

  const [farm, setFarm] = useState<any>(null);
  const [visitSummary, setVisitSummary] = useState<any>(null);
  const [visitMethod, setVisitMethod] = useState("onsite");
  const [visitDate, setVisitDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [loading, setLoading] = useState(true);

  // ----------------------------
  // Load farm + visit summary
  // ----------------------------
  useEffect(() => {
    if (!farmId) return;

    const loadData = async () => {
      try {
        const farmRes = await fetch(
          `${API_BASE_URL}/farms/${farmId}`
        );
        const farmData = await farmRes.json();
        setFarm(farmData);

        const visitRes = await fetch(
          `${API_BASE_URL}/farms/${farmId}/visits/summary`
        );
        const visitData = await visitRes.json();
        setVisitSummary(visitData);
      } catch (err) {
        console.error("Failed to load farm data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [farmId]);

  // ----------------------------
  // Add visit
  // ----------------------------
  const handleAddVisit = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/farms/${farmId}/visits`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            method: visitMethod,
            date: visitDate,
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Failed to add visit");
      }

      // Reload summary
      const summaryRes = await fetch(
        `${API_BASE_URL}/farms/${farmId}/visits/summary`
      );
      const summaryData = await summaryRes.json();
      setVisitSummary(summaryData);
    } catch (err) {
      Alert.alert("Error", "Failed to add visit");
    }
  };

  // ----------------------------
  // Helpers
  // ----------------------------
  const changeDateByDays = (days: number) => {
    const d = new Date(visitDate);
    d.setDate(d.getDate() + days);
    setVisitDate(d.toISOString().slice(0, 10));
  };

  // ----------------------------
  // Render states
  // ----------------------------
  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!farm) {
    return (
      <View style={styles.container}>
        <Text>Farm not found.</Text>
      </View>
    );
  }

  // ----------------------------
  // UI
  // ----------------------------
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{farm.name}</Text>

      <Text style={styles.label}>Address</Text>
      <Text>{farm.address}</Text>

      <Text style={styles.label}>Phone</Text>
      <Text>{farm.phone}</Text>

      {/* ================= VISITS ================= */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Visits</Text>

        <Text>
          Total visits: {visitSummary?.totalVisits || 0}
        </Text>

        <Text>
          Last visit:{" "}
          {visitSummary?.lastVisitDate
            ? new Date(
                visitSummary.lastVisitDate
              ).toLocaleDateString()
            : "-"}
        </Text>

        {/* Date selector (MOBILE SAFE) */}
        <Text style={styles.label}>Visit Date</Text>
        <View style={styles.dateRow}>
          <Pressable onPress={() => changeDateByDays(-1)}>
            <Text style={styles.dateBtn}>◀</Text>
          </Pressable>

          <Text style={styles.dateText}>
            {new Date(visitDate).toLocaleDateString()}
          </Text>

          <Pressable onPress={() => changeDateByDays(1)}>
            <Text style={styles.dateBtn}>▶</Text>
          </Pressable>
        </View>

        {/* Visit Method */}
        <View style={styles.methodRow}>
          {VISIT_METHODS.map((m) => (
            <Pressable
              key={m}
              onPress={() => setVisitMethod(m)}
            >
              <Text
                style={[
                  styles.methodBtn,
                  visitMethod === m &&
                    styles.methodBtnActive,
                ]}
              >
                {m}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Add Visit */}
        <Pressable onPress={handleAddVisit}>
          <Text style={styles.addBtn}>
            + Add Visit
          </Text>
        </Pressable>

        {/* Visit History */}
        {visitSummary?.visits?.map((v: any, i: number) => (
          <Text key={i} style={styles.visitItem}>
            {new Date(v.date).toLocaleDateString()} —{" "}
            {v.method}
          </Text>
        ))}
      </View>

      {/* ================= ACTIONS ================= */}
      <Pressable
        onPress={() =>
          router.push(`/farms/${farmId}/edit`)
        }
      >
        <Text style={styles.editText}>Edit Farm</Text>
      </Pressable>
    </View>
  );
}

// ----------------------------
// Styles
// ----------------------------
const styles = StyleSheet.create({
  container: { padding: 20 },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 10,
  },
  label: {
    marginTop: 10,
    fontWeight: "600",
  },
  section: { marginTop: 30 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 6,
  },
  dateBtn: {
    fontSize: 18,
    paddingHorizontal: 10,
  },
  dateText: {
    fontSize: 16,
  },
  methodRow: {
    flexDirection: "row",
    marginTop: 10,
    gap: 10,
  },
  methodBtn: {
    padding: 8,
    borderWidth: 1,
    borderColor: "#aaa",
  },
  methodBtnActive: {
    backgroundColor: "#ddd",
  },
  addBtn: {
    color: "green",
    fontSize: 16,
    marginTop: 10,
  },
  visitItem: {
    marginTop: 5,
  },
  editText: {
    marginTop: 30,
    color: "blue",
    fontSize: 18,
  },
});

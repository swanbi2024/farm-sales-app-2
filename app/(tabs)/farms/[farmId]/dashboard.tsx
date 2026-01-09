import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { authFetch } from "../../../../lib/authFetch";

const API_BASE_URL =
  "https://9bi9x46wyl.execute-api.us-east-1.amazonaws.com/prod";

type DashboardData = {
  farmId: string;
  name: string;
  address: string;
  phone: string;
  imageUrl?: string;
  visits: {
    total: number;
    lastVisit: string | null;
  };
  records: {
    total: number;
    lastRecord: {
      date: string;
      method: string;
    } | null;
  };
};

export default function FarmDashboardScreen() {
  const params = useLocalSearchParams();
  const farmId =
    Array.isArray(params.farmId) ? params.farmId[0] : params.farmId;

  const router = useRouter();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await authFetch(
        `${API_BASE_URL}/farms/${farmId}/dashboard`
      );
      if (!res.ok) throw new Error("Failed to load dashboard");
      setData(await res.json());
    } catch (err) {
      console.error(err);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (farmId) fetchDashboard();
    }, [farmId])
  );

  // ✅ FINAL DELETE HANDLER (WEB + NATIVE)
  const handleDeleteFarm = async () => {
    let confirmed = false;

    if (Platform.OS === "web") {
      confirmed = window.confirm(
        "Are you sure you want to delete this farm? This action cannot be undone."
      );
    } else {
      confirmed = await new Promise<boolean>((resolve) => {
        Alert.alert(
          "Delete Farm",
          "Are you sure you want to delete this farm? This action cannot be undone.",
          [
            { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
            {
              text: "Delete",
              style: "destructive",
              onPress: () => resolve(true),
            },
          ]
        );
      });
    }

    if (!confirmed) return;

    try {
      const res = await authFetch(
        `${API_BASE_URL}/farms/${farmId}`,
        { method: "DELETE" }
      );

      if (res.ok) {
        if (Platform.OS === "web") {
          window.alert("Farm deleted successfully");
          router.replace("/farms/view");
        } else {
          Alert.alert(
            "Success",
            "Farm deleted successfully",
            [{ text: "OK", onPress: () => router.replace("/farms/view") }]
          );
        }
        return;
      }

      const msg = await res.text();
      window.alert(msg || "Failed to delete farm");
    } catch (err) {
      console.warn("Delete interrupted:", err);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.container}>
        <Text>Farm not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Pressable onPress={() => router.push("/farms/view")}>
        <Text style={styles.back}>← Back to Farms</Text>
      </Pressable>

      {/* Farm Image */}
      <Image
        source={{
          uri:
            data.imageUrl ||
            "https://via.placeholder.com/600x400?text=No+Farm+Image",
        }}
        style={styles.image}
      />

      <Text style={styles.title}>{data.name}</Text>
      <Text style={styles.sub}>{data.address}</Text>
      <Text style={styles.sub}>{data.phone}</Text>

      <View style={styles.card}>
        <Text style={styles.section}>Visits</Text>
        <Text>Total visits: {data.visits.total}</Text>
        <Text>Last visit: {data.visits.lastVisit || "-"}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Records</Text>
        <Text>Total records: {data.records.total}</Text>
        <Text>
          Last record:{" "}
          {data.records.lastRecord
            ? `${data.records.lastRecord.date} (${data.records.lastRecord.method})`
            : "-"}
        </Text>
      </View>

      <Pressable
        style={styles.editBtn}
        onPress={() => router.push(`/farms/${farmId}/edit`)}
      >
        <Text style={styles.actionText}>Edit Farm</Text>
      </Pressable>

      <Pressable style={styles.deleteBtn} onPress={handleDeleteFarm}>
        <Text style={styles.deleteText}>Delete Farm</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  back: { color: "blue", marginBottom: 10 },
  title: { fontSize: 26, fontWeight: "bold" },
  sub: { color: "#555", marginTop: 2 },

  image: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: "#eee",
  },

  card: {
    marginTop: 16,
    padding: 15,
    backgroundColor: "#f4f4f4",
    borderRadius: 8,
  },
  section: { fontSize: 18, fontWeight: "600", marginBottom: 6 },

  editBtn: {
    marginTop: 20,
    backgroundColor: "#4a90e2",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteBtn: {
    marginTop: 12,
    backgroundColor: "#d9534f",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  actionText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  deleteText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});


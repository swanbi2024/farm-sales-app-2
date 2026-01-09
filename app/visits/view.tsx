import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { authFetch } from "../../lib/authFetch";
const API_BASE_URL =
  "https://9bi9x46wyl.execute-api.us-east-1.amazonaws.com/prod";

type VisitSummary = {
  farmId: string;
  farmName: string;
  totalVisits: number;
  lastVisit: string;
};

export default function ViewVisitsScreen() {
  const [data, setData] = useState<VisitSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      const response = await authFetch(
        `${API_BASE_URL}/visits/summary`
      );
      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error("Failed to load visit summary:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const renderItem = ({
    item,
  }: {
    item: VisitSummary;
  }) => (
    <View style={styles.card}>
      <Text style={styles.farmName}>
        {item.farmName}
      </Text>

      <View style={styles.row}>
        <Text style={styles.label}>Total Visits</Text>
        <Text style={styles.value}>
          {item.totalVisits}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Last Visit</Text>
        <Text style={styles.value}>
          {item.lastVisit}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Visit Summary
      </Text>

      {loading ? (
        <Text>Loading...</Text>
      ) : data.length === 0 ? (
        <Text>No visits recorded.</Text>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.farmId}
          renderItem={renderItem}
        />
      )}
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
  card: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  farmName: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    color: "#555",
  },
  value: {
    fontSize: 14,
    fontWeight: "500",
  },
});


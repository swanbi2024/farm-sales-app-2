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

type RecordSummary = {
  farmId: string;
  farmName: string;
  totalRecords: number;
  lastRecordDate: string;
  previousRecordDate: string | null;
  daysSincePrevious: number | null;
  lastMethod: string;
};

export default function ViewRecordsScreen() {
  const [data, setData] = useState<RecordSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      const response = await authFetch(
        `${API_BASE_URL}/records/summary`
      );
      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error("Failed to load record summary:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const renderItem = ({ item }: { item: RecordSummary }) => (
    <View style={styles.card}>
      <Text style={styles.farmName}>{item.farmName}</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Total Records</Text>
        <Text style={styles.value}>{item.totalRecords}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Last Presented</Text>
        <Text style={styles.value}>{item.lastRecordDate}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Interval Since Previous</Text>
        <Text style={styles.value}>
          {item.daysSincePrevious !== null
            ? `${item.daysSincePrevious} days`
            : "-"}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Last Method</Text>
        <Text style={styles.value}>{item.lastMethod}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Record Summary</Text>

      {loading ? (
        <Text>Loading...</Text>
      ) : data.length === 0 ? (
        <Text>No records found.</Text>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.farmId}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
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
    fontSize: 40,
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
    fontSize: 30,
    fontWeight: "600",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: {
    fontSize: 18,
    fontWeight: "400",
    color: "#07000e",
  },
  value: {
    fontSize: 20,
    fontWeight: "500",
  },
});

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { logout } from "../../auth";

const API_BASE_URL =
  "https://8b0hacn560.execute-api.us-east-1.amazonaws.com/prod";

export default function FarmsScreen() {
  const router = useRouter();
  const [farms, setFarms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    logout();
    router.replace("/");
  };

  const fetchFarms = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/farms`);
      const data = await response.json();
      setFarms(data);
    } catch (err) {
      console.error("Failed to load farms:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFarms();
  }, []);

  const handleDelete = (farmId: string) => {
    Alert.alert(
      "Delete Farm",
      "Are you sure you want to delete this farm?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await fetch(`${API_BASE_URL}/farms/${farmId}`, {
                method: "DELETE",
              });
              fetchFarms(); // refresh list
            } catch (err) {
              console.error("Failed to delete farm:", err);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.title}>My Farms</Text>

      <Link href="/farms/create">
        <Text style={styles.createLink}>+ Create New Farm</Text>
      </Link>

      {loading ? (
        <Text>Loading farms...</Text>
      ) : farms.length === 0 ? (
        <Text>No farms yet.</Text>
      ) : (
        <FlatList
          data={farms}
          keyExtractor={(item) => item.farmId}
          renderItem={({ item }) => (
            <View style={styles.farmRow}>
              <Link href={`/farms/${item.farmId}`}>
                <Text style={styles.link}>{item.name}</Text>
              </Link>

              <TouchableOpacity
                onPress={() => handleDelete(item.farmId)}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          )}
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
    fontSize: 24,
    marginBottom: 15,
  },
  createLink: {
    fontSize: 18,
    color: "green",
    marginBottom: 20,
  },
  farmRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  link: {
    fontSize: 18,
    color: "blue",
  },
  deleteText: {
    color: "red",
    fontWeight: "600",
  },
  logoutBtn: {
    alignSelf: "flex-end",
    marginBottom: 10,
  },
  logoutText: {
    color: "red",
    fontWeight: "600",
  },
});

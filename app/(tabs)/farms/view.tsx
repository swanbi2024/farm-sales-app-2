import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { authFetch } from "../../../lib/authFetch";

const API_BASE_URL =
  "https://9bi9x46wyl.execute-api.us-east-1.amazonaws.com/prod";

type Farm = {
  farmId: string;
  name: string;
  phone: string;
  address: string;
};

export default function FarmsViewScreen() {
  const router = useRouter();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFarms = async () => {
    try {
      const response = await authFetch(`${API_BASE_URL}/farms`);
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

  const callPhone = (phone: string) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`);
  };

  const openMaps = (address: string) => {
    if (!address) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      address
    )}`;
    Linking.openURL(url);
  };

  const renderItem = ({ item }: { item: Farm }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.name}</Text>

      <View style={styles.actionsRow}>
        <Pressable onPress={() => callPhone(item.phone)}>
          <Text style={styles.actionText}>📞 {item.phone}</Text>
        </Pressable>

        <Pressable onPress={() => openMaps(item.address)}>
          <Text style={styles.actionText}>📍 Map</Text>
        </Pressable>
      </View>

      <Text style={styles.address}>{item.address}</Text>

      <Pressable
        style={styles.viewButton}
        onPress={() =>
          router.push(`/farms/${item.farmId}/dashboard`)
        }
      >
        <Text style={styles.viewText}>View Farm</Text>
      </Pressable>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (farms.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>My Farms</Text>
        <Text>No farms found.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={farms}
      keyExtractor={(item) => item.farmId}
      renderItem={renderItem}
      contentContainerStyle={styles.listContent}
      ListHeaderComponent={
        <Text style={styles.title}>My Farms</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40, // ✅ allows scrolling past last card
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    elevation: 2,
  },
  name: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 6,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  actionText: {
    color: "#4a90e2",
    fontSize: 14,
  },
  address: {
    color: "#555",
    marginBottom: 10,
  },
  viewButton: {
    backgroundColor: "#4a90e2",
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  viewText: {
    color: "#fff",
    fontWeight: "600",
  },
});

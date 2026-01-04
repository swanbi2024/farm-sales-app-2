import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";

const API_BASE_URL =
  "https://8b0hacn560.execute-api.us-east-1.amazonaws.com/prod";

export default function EditFarmScreen() {
  const { farmId } = useLocalSearchParams<{ farmId: string }>();
  const router = useRouter();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);

  // Load existing farm
  useEffect(() => {
    if (!farmId) return;

    const fetchFarm = async () => {
      const response = await fetch(
        `${API_BASE_URL}/farms/${farmId}`
      );
      const data = await response.json();

      setName(data.name || "");
      setAddress(data.address || "");
      setPhone(data.phone || "");
      setLoading(false);
    };

    fetchFarm();
  }, [farmId]);

  const handleSave = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/farms/${farmId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            address,
            phone,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Update failed");
      }

      router.replace(`/farms/${farmId}`);
    } catch (err) {
      alert("Failed to update farm");
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Edit Farm</Text>

      <Text>Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      <Text>Address</Text>
      <TextInput
        style={styles.input}
        value={address}
        onChangeText={setAddress}
      />

      <Text>Phone</Text>
      <TextInput
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
      />

      <Pressable onPress={handleSave}>
        <Text style={styles.saveText}>Save Changes</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 15,
    borderRadius: 5,
  },
  saveText: {
    color: "green",
    fontSize: 18,
    fontWeight: "600",
  },
});

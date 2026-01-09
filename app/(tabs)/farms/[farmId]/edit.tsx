import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { authFetch } from "../../../../lib/authFetch";
const API_BASE_URL =
  "https://9bi9x46wyl.execute-api.us-east-1.amazonaws.com/prod";

export default function EditFarmScreen() {
  const { farmId } = useLocalSearchParams();
  const router = useRouter();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFarm = async () => {
      try {
        const res = await authFetch(
          `${API_BASE_URL}/farms/${farmId}/dashboard`
        );
        const data = await res.json();
        setName(data.name);
        setAddress(data.address);
        setPhone(data.phone);
      } catch (err) {
        console.error(err);
        setError("Failed to load farm");
      } finally {
        setLoading(false);
      }
    };

    fetchFarm();
  }, [farmId]);

  const handleSave = async () => {
    setError("");

    if (!name || !address || !phone) {
      setError("All fields are required");
      return;
    }

    try {
      setSaving(true);

      const res = await authFetch(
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

      if (!res.ok) {
        throw new Error("Update failed");
      }

      router.replace(`/farms/${farmId}/dashboard`);
    } catch (err) {
      console.error(err);
      setError("Failed to update farm");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Text>Loading...</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Edit Farm</Text>

      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Farm Name"
      />

      <TextInput
        style={styles.input}
        value={address}
        onChangeText={setAddress}
        placeholder="Address"
      />

      <TextInput
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
        placeholder="Phone"
        keyboardType="phone-pad"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={styles.saveButton}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveText}>
          {saving ? "Saving..." : "Save Changes"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 6,
    marginBottom: 14,
  },
  saveButton: {
    backgroundColor: "#4a90e2",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  error: {
    color: "red",
    marginBottom: 10,
  },
});

import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Button,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { authFetch } from "../../../lib/authFetch";

const API_BASE_URL =
  "https://9bi9x46wyl.execute-api.us-east-1.amazonaws.com/prod";

export default function CreateFarmScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const handleSave = async () => {
    setError("");

    if (!name || !address || !phone) {
      Alert.alert("Missing fields", "All fields are required.");
      return;
    }

    setLoading(true);

    try {
      // 1️⃣ Create farm
      const createRes = await authFetch(`${API_BASE_URL}/farms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, address, phone }),
      });

      if (!createRes.ok) {
        throw new Error("Create farm failed");
      }

      const { farmId } = await createRes.json();

      // 2️⃣ Upload image (optional)
      if (image) {
        try {
          // Get presigned URL
          const presignRes = await authFetch(
            `${API_BASE_URL}/farms/${farmId}/image-upload`,
            { method: "POST" }
          );

          const { uploadUrl, imageUrl } = await presignRes.json();

          // Read image
          const imgRes = await fetch(image.uri);
          const blob = await imgRes.blob();

          // 🔑 THIS HEADER IS REQUIRED
          await fetch(uploadUrl, {
            method: "PUT",
            headers: {
              "Content-Type": "image/jpeg",
            },
            body: blob,
          });

          // Save imageUrl to DynamoDB
          await authFetch(`${API_BASE_URL}/farms/${farmId}/image`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageUrl }),
          });
        } catch {
          setError("Farm was created, but image upload failed.");
        }
      }

      router.replace("/farms/view");
    } catch (err) {
      Alert.alert("Error", "Failed to create farm.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Farm</Text>

      <Pressable style={styles.imageBox} onPress={pickImage}>
        <Image
          source={{
            uri:
              image?.uri ||
              "https://via.placeholder.com/600x400?text=Upload+Farm+Photo",
          }}
          style={styles.image}
        />
        <Text style={styles.uploadText}>
          {image ? "Change Photo" : "Upload Farm Photo"}
        </Text>
      </Pressable>

      <TextInput
        style={styles.input}
        placeholder="Farm Name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Address"
        value={address}
        onChangeText={setAddress}
      />

      <TextInput
        style={styles.input}
        placeholder="Phone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      {error ? <Text style={styles.warning}>{error}</Text> : null}

      <Button
        title={loading ? "Saving..." : "Save Farm"}
        onPress={handleSave}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  imageBox: { marginBottom: 16 },
  image: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    backgroundColor: "#eee",
  },
  uploadText: {
    textAlign: "center",
    marginTop: 6,
    color: "#4a90e2",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 6,
    marginBottom: 12,
  },
  warning: {
    color: "#b45309",
    marginBottom: 10,
  },
});

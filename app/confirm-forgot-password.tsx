import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    Button,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { confirmPasswordReset } from "./auth";

export default function ConfirmPasswordScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email?: string }>();

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setError("");
    setMessage("");

    if (!email) {
      setError("Missing email. Please restart password reset.");
      return;
    }

    if (!code || !newPassword || !confirmPassword) {
      setError("All fields are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      console.log("CONFIRMING PASSWORD RESET FOR:", email);

      await confirmPasswordReset(email, code, newPassword);

      console.log("PASSWORD RESET SUCCESS");

      setMessage("Password reset successful. Redirecting to login...");

      setTimeout(() => {
        router.replace("/");
      }, 1500);
    } catch (err: any) {
      console.error("CONFIRM RESET ERROR:", err);
      setError(err?.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Confirm New Password</Text>

      <Text style={styles.subtitle}>
        Enter the verification code sent to {email}
      </Text>

      <TextInput
        placeholder="Verification Code"
        placeholderTextColor="#888"
        keyboardType="number-pad"
        value={code}
        onChangeText={setCode}
        style={styles.input}
      />

      <TextInput
        placeholder="New Password"
        placeholderTextColor="#888"
        secureTextEntry
        value={newPassword}
        onChangeText={setNewPassword}
        style={styles.input}
      />

      <TextInput
        placeholder="Confirm New Password"
        placeholderTextColor="#888"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        style={styles.input}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={{ marginTop: 10 }}>
        <Button
          title={loading ? "Resetting..." : "Reset Password"}
          onPress={handleConfirm}
          disabled={loading}
        />
      </View>

      <View style={{ marginTop: 15 }}>
        <Button title="Back to Login" onPress={() => router.replace("/")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: "center",
    color: "#555",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 5,
    marginBottom: 12,
    backgroundColor: "#fff",
    color: "#000",
  },
  error: {
    color: "red",
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    color: "green",
    marginBottom: 10,
    textAlign: "center",
  },
});

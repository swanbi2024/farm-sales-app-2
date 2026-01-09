import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Button,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { requestPasswordReset } from "./auth";

export default function ForgotPasswordScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendCode = async () => {
    setError("");
    setMessage("");

    if (!email) {
      setError("Please enter your email.");
      return;
    }

    try {
      setLoading(true);
      console.log("REQUESTING PASSWORD RESET FOR:", email);

      await requestPasswordReset(email);

      console.log("RESET CODE SENT");

      setMessage(
        "If an account exists, a verification code has been sent to your email."
      );

      router.push({
        pathname: "/confirm-forgot-password",
        params: { email },
      });
    } catch (err: any) {
      console.error("RESET PASSWORD ERROR:", err);
      setError(err?.message || "Failed to send reset code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reset Password</Text>

      <Text style={styles.subtitle}>
        Enter your email and we will send you a verification code.
      </Text>

      <TextInput
        placeholder="Email"
        placeholderTextColor="#888"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={{ marginTop: 10 }}>
        <Button
          title={loading ? "Sending..." : "Send Reset Code"}
          onPress={handleSendCode}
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

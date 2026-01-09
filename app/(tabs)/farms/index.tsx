import { Link, useRouter } from "expo-router";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { logout } from "../../auth";

export default function MainMenuScreen() {
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace("/");
  };

  return (
    <View style={styles.container}>
      {/* Logout */}
      <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Main Menu</Text>

      {/* Farms Section */}
      <Text style={styles.sectionTitle}>Farms</Text>

      <Link href="/farms/create">
        <Text style={styles.link}>+ Create New Farm</Text>
      </Link>

      <Link href="/farms/view">
        <Text style={styles.link}>📂 View My Farms</Text>
      </Link>

      {/* Tasks Section */}
      <Text style={styles.sectionTitle}>Tasks</Text>

      <Link href="/tasks/create">
        <Text style={styles.link}>+ Create New Task</Text>
      </Link>

      <Link href="/tasks/viewtask">
        <Text style={styles.link}>📒 View My Tasks</Text>
      </Link>

      <Link href="/tasks/updatetasks">
        <Text style={styles.link}>✏️ Update My Tasks</Text>
      </Link>

      {/* Visits Section */}
      <Text style={styles.sectionTitle}>Farm Visits</Text>

      <Link href="/visits/create">
        <Text style={styles.link}>📝 Create Farm Visit</Text>
      </Link>

      <Link href="/visits/view">
        <Text style={styles.link}>📊 View Farm Visits</Text>
      </Link>

      {/* Records Section */}
      <Text style={styles.sectionTitle}>Repo Record Evaluation</Text>

      <Link href="/records/create">
        <Text style={styles.link}>🧾 Presentation Date</Text>
      </Link>

      <Link href="/records/view">
        <Text style={styles.link}>📑 View Presentation Date</Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 10,
  },
  link: {
    fontSize: 18,
    color: "green",
    marginBottom: 10,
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

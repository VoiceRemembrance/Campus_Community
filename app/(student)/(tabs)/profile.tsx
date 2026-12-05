import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { UserRound, Settings, Bookmark, Bell, ShieldCheck, LogOut, ChevronRight } from "lucide-react-native";
import { Screen } from "../../../components/Screen";
import { colors } from "../../../theme/colors";
import { router } from "expo-router";
import { AuthUser, getProfile, logout } from "../../../src/services/api";

const options = [
  { title: "Saved items", icon: <Bookmark color={colors.navy} size={19}/> },
  { title: "Notifications", icon: <Bell color={colors.navy} size={19}/> },
  { title: "Settings", icon: <Settings color={colors.navy} size={19}/> },
  { title: "Privacy & security", icon: <ShieldCheck color={colors.navy} size={19}/> },
];

export default function ProfileScreen() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  useEffect(() => { getProfile().then(setUser).catch(error => Alert.alert("Profile unavailable", error instanceof Error ? error.message : "Please try again.")); }, []);
  async function handleLogout() {
    if (signingOut) return;
    try { setSigningOut(true); await logout(); router.replace("/(auth)/login"); }
    catch (error) { Alert.alert("Sign out failed", error instanceof Error ? error.message : "Please try again."); }
    finally { setSigningOut(false); }
  }
  return (
    <Screen contentStyle={styles.content}>
      <Text style={styles.title}>My profile</Text>
      <View style={styles.profileCard}>
        <View style={styles.avatar}><UserRound color={colors.navy} size={35}/></View>
        <Text style={styles.name}>{user?.name || "Loading profile…"}</Text>
        <Text style={styles.email}>{user?.email || ""}</Text>
        {user?.role === "ADMIN" && <Text style={styles.preview}>Administrator account</Text>}
      </View>
      <View style={styles.options}>
        {options.map(item => <Pressable key={item.title} style={styles.option} onPress={() => item.title === "Saved items" ? router.push("/(student)/(tabs)/bookmarks" as never) : Alert.alert(item.title, "This section will be implemented in a later feature phase.")}><View style={styles.optionIcon}>{item.icon}</View><Text style={styles.optionText}>{item.title}</Text><ChevronRight color={colors.muted} size={18}/></Pressable>)}
      </View>
      <Pressable style={styles.logout} onPress={() => void handleLogout()}>
        {signingOut ? <ActivityIndicator color={colors.danger}/> : <LogOut color={colors.danger} size={18}/>}<Text style={styles.logoutText}>{signingOut ? "Signing out…" : "Sign out"}</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 12, gap: 20 },
  title: { color: colors.navy, fontSize: 28, fontWeight: "900" },
  profileCard: { backgroundColor: colors.navy, borderRadius: 22, padding: 24, alignItems: "center", gap: 7 },
  avatar: { width: 76, height: 76, borderRadius: 26, backgroundColor: colors.lightGreen, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  name: { color: colors.white, fontSize: 19, fontWeight: "900" },
  email: { color: "#D5DFEF", fontSize: 12 },
  preview: { color: colors.lightGreen, fontSize: 10, marginTop: 5 },
  options: { backgroundColor: colors.white, borderRadius: 19, paddingHorizontal: 14 },
  option: { minHeight: 58, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: "#EFF1F5" },
  optionIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: "#F0F3F8", alignItems: "center", justifyContent: "center" },
  optionText: { color: colors.navy, fontSize: 13, fontWeight: "700", flex: 1 },
  logout: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, padding: 15 },
  logoutText: { color: colors.danger, fontWeight: "800", fontSize: 13 },
});

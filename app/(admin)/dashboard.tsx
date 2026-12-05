import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Users, CalendarDays, Megaphone, Building2 } from "lucide-react-native";
import { Screen } from "../../components/Screen";
import { colors } from "../../theme/colors";

const stats = [
  { title: "Students", value: "—", icon: <Users color={colors.navy} size={22}/>, color: colors.lightGreen },
  { title: "Clubs", value: "—", icon: <Building2 color={colors.navy} size={22}/>, color: colors.cyan },
  { title: "Events", value: "—", icon: <CalendarDays color={colors.navy} size={22}/>, color: colors.lavender },
  { title: "Announcements", value: "—", icon: <Megaphone color={colors.navy} size={22}/>, color: colors.gold },
];

export default function AdminDashboard() {
  return (
    <Screen contentStyle={styles.content}>
      <Text style={styles.eyebrow}>ADMINISTRATION</Text>
      <Text style={styles.title}>Platform overview</Text>
      <Text style={styles.subtitle}>Management tools and campus activity.</Text>
      <View style={styles.grid}>{stats.map(s => <View key={s.title} style={[styles.card, { backgroundColor: s.color }]}>{s.icon}<Text style={styles.value}>{s.value}</Text><Text style={styles.label}>{s.title}</Text></View>)}</View>
      <View style={styles.notice}><Text style={styles.noticeTitle}>Admin preview</Text><Text style={styles.noticeText}>This route is a UI shell. Real administrator access, metrics and management actions will be protected by the backend role system.</Text></View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 12, gap: 12 },
  eyebrow: { color: "#4264D8", fontSize: 10, fontWeight: "900", letterSpacing: 1.8 },
  title: { color: colors.navy, fontSize: 28, fontWeight: "900" },
  subtitle: { color: colors.muted, fontSize: 13 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 10 },
  card: { width: "47%", minHeight: 130, borderRadius: 19, padding: 16, justifyContent: "space-between" },
  value: { color: colors.navy, fontSize: 25, fontWeight: "900" },
  label: { color: colors.navy, fontSize: 12, fontWeight: "800" },
  notice: { backgroundColor: colors.white, padding: 18, borderRadius: 18, marginTop: 10, gap: 7 },
  noticeTitle: { color: colors.navy, fontSize: 15, fontWeight: "900" },
  noticeText: { color: colors.muted, fontSize: 12, lineHeight: 19 },
});

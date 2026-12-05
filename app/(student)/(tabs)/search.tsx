import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Search as SearchIcon, Compass, Users, CalendarDays, Megaphone } from "lucide-react-native";
import { Screen } from "../../../components/Screen";
import { colors } from "../../../theme/colors";

const categories = [
  { title: "Clubs", subtitle: "Explore student communities", icon: <Users color={colors.navy} size={20}/>, color: colors.lightGreen },
  { title: "Events", subtitle: "Discover campus activities", icon: <CalendarDays color={colors.navy} size={20}/>, color: colors.cyan },
  { title: "Announcements", subtitle: "Stay updated", icon: <Megaphone color={colors.navy} size={20}/>, color: colors.lavender },
];

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const results = categories.filter(x => (x.title + x.subtitle).toLowerCase().includes(query.toLowerCase()));
  return (
    <Screen contentStyle={styles.content}>
      <View><Text style={styles.eyebrow}>DISCOVER</Text><Text style={styles.title}>Search campus</Text><Text style={styles.subtitle}>Find clubs, events, resources and more.</Text></View>
      <View style={styles.search}><SearchIcon color={colors.muted} size={19}/><TextInput value={query} onChangeText={setQuery} placeholder="What are you looking for?" placeholderTextColor="#98A3B3" style={styles.input}/></View>
      <Text style={styles.section}>EXPLORE CATEGORIES</Text>
      {results.map(item => <View key={item.title} style={styles.item}><View style={[styles.icon, { backgroundColor: item.color }]}>{item.icon}</View><View style={{ flex: 1 }}><Text style={styles.itemTitle}>{item.title}</Text><Text style={styles.itemSubtitle}>{item.subtitle}</Text></View><Compass color={colors.muted} size={18}/></View>)}
      {results.length === 0 ? <Text style={styles.empty}>No matching categories found.</Text> : null}
      <Text style={styles.note}>Global search across live campus data will be added with the API.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 12, gap: 18 },
  eyebrow: { color: "#4264D8", fontSize: 10, fontWeight: "900", letterSpacing: 1.8 },
  title: { color: colors.navy, fontSize: 29, fontWeight: "900", marginTop: 6 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 5 },
  search: { backgroundColor: colors.white, minHeight: 54, borderRadius: 15, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, gap: 10 },
  input: { flex: 1, color: colors.navy, fontSize: 13 },
  section: { color: colors.muted, fontSize: 10, fontWeight: "900", letterSpacing: 1.3 },
  item: { backgroundColor: colors.white, borderRadius: 17, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  itemTitle: { color: colors.navy, fontWeight: "800", fontSize: 14 },
  itemSubtitle: { color: colors.muted, fontSize: 11, marginTop: 4 },
  empty: { color: colors.muted, textAlign: "center", padding: 25 },
  note: { color: "#9AA5B5", fontSize: 10, textAlign: "center" },
});

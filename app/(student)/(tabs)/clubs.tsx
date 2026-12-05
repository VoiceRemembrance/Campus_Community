import React, { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View, Pressable } from "react-native";
import { Search, Users, ArrowUpRight } from "lucide-react-native";
import { Screen } from "../../../components/Screen";
import { clubs } from "../../../data/mock";
import { colors } from "../../../theme/colors";

export default function ClubsScreen() {
  const [query, setQuery] = useState("");
  const [joined, setJoined] = useState<string[]>([]);
  const filtered = clubs.filter(c => (c.name + c.category).toLowerCase().includes(query.toLowerCase()));

  return (
    <Screen contentStyle={styles.content}>
      <View><Text style={styles.eyebrow}>FIND YOUR COMMUNITY</Text><Text style={styles.title}>Campus clubs</Text><Text style={styles.subtitle}>Meet people who share your interests.</Text></View>
      <View style={styles.search}><Search color={colors.muted} size={18}/><TextInput value={query} onChangeText={setQuery} placeholder="Search clubs..." placeholderTextColor="#98A3B3" style={styles.searchInput}/></View>
      <Text style={styles.count}>{filtered.length} COMMUNITIES</Text>
      {filtered.map(club => {
        const isJoined = joined.includes(club.id);
        return <View key={club.id} style={styles.card}>
          <View style={[styles.icon, { backgroundColor: club.color }]}><Users color={colors.navy} size={23}/></View>
          <View style={{ flex: 1, gap: 4 }}><Text style={styles.name}>{club.name}</Text><Text style={styles.category}>{club.category} · {club.members} members</Text><Text style={styles.description}>{club.description}</Text></View>
          <Pressable style={[styles.join, isJoined && styles.joined]} onPress={() => { setJoined(old => isJoined ? old.filter(x => x !== club.id) : [...old, club.id]); }}>
            <Text style={[styles.joinText, isJoined && styles.joinedText]}>{isJoined ? "Joined" : "Join"}</Text>
          </Pressable>
        </View>;
      })}
      <Text style={styles.note}>Join actions are local previews and will be persisted through the backend later.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 12, gap: 18 },
  eyebrow: { color: "#4264D8", fontSize: 10, fontWeight: "900", letterSpacing: 1.8 },
  title: { color: colors.navy, fontSize: 29, fontWeight: "900", marginTop: 6 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 5 },
  search: { height: 52, backgroundColor: colors.white, borderRadius: 15, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 10 },
  searchInput: { flex: 1, color: colors.navy, fontSize: 13 },
  count: { color: colors.muted, fontSize: 10, fontWeight: "900", letterSpacing: 1.2 },
  card: { backgroundColor: colors.white, borderRadius: 19, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  name: { color: colors.navy, fontSize: 14, fontWeight: "900" },
  category: { color: "#65758B", fontSize: 10, fontWeight: "700" },
  description: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  join: { backgroundColor: colors.navy, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 9 },
  joined: { backgroundColor: colors.lightGreen },
  joinText: { color: colors.white, fontSize: 11, fontWeight: "800" },
  joinedText: { color: colors.navy },
  note: { color: "#9AA5B5", fontSize: 10, textAlign: "center" },
});

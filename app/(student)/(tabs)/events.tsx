import React from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { CalendarDays, MapPin, Clock, Users } from "lucide-react-native";
import { Screen } from "../../../components/Screen";
import { events } from "../../../data/mock";
import { colors } from "../../../theme/colors";

export default function EventsScreen() {
  return (
    <Screen contentStyle={styles.content}>
      <View><Text style={styles.eyebrow}>CAMPUS CALENDAR</Text><Text style={styles.title}>Events & activities</Text><Text style={styles.subtitle}>Find something exciting to be part of.</Text></View>
      {events.map(event => (
        <View key={event.id} style={styles.card}>
          <View style={[styles.banner, { backgroundColor: event.color }]}><CalendarDays color={colors.navy} size={28}/><Text style={styles.date}>{event.date}</Text></View>
          <View style={styles.body}>
            <Text style={styles.category}>{event.category.toUpperCase()} · {event.club}</Text>
            <Text style={styles.name}>{event.title}</Text>
            <View style={styles.meta}><Clock size={14} color={colors.muted}/><Text style={styles.metaText}>{event.time}</Text><MapPin size={14} color={colors.muted}/><Text style={styles.metaText}>{event.venue}</Text></View>
            <View style={styles.bottom}><View style={styles.attendees}><Users size={14} color={colors.muted}/><Text style={styles.metaText}>{event.attendees} interested</Text></View><Pressable style={styles.button} onPress={() => Alert.alert("Preview mode", "Event registration will be connected to the backend.")}><Text style={styles.buttonText}>View event</Text></Pressable></View>
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 12, gap: 18 },
  eyebrow: { color: "#4264D8", fontSize: 10, fontWeight: "900", letterSpacing: 1.8 },
  title: { color: colors.navy, fontSize: 28, fontWeight: "900", marginTop: 6 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 5 },
  card: { backgroundColor: colors.white, borderRadius: 20, overflow: "hidden" },
  banner: { height: 88, padding: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  date: { color: colors.navy, fontSize: 16, fontWeight: "900" },
  body: { padding: 16, gap: 9 },
  category: { color: "#68778D", fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  name: { color: colors.navy, fontSize: 17, fontWeight: "900" },
  meta: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  metaText: { color: colors.muted, fontSize: 10 },
  bottom: { borderTopWidth: 1, borderTopColor: "#EDF0F5", paddingTop: 12, marginTop: 4, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  attendees: { flexDirection: "row", alignItems: "center", gap: 5 },
  button: { backgroundColor: colors.navy, borderRadius: 11, paddingHorizontal: 14, paddingVertical: 9 },
  buttonText: { color: colors.white, fontSize: 11, fontWeight: "800" },
});

import React, { useEffect, useState } from "react";
import { Alert } from "react-native";
import { StyleSheet, Text, View, Pressable } from "react-native";
import { Bell, Users, CalendarDays, BookOpen, MessageCircle, Megaphone, ArrowRight } from "lucide-react-native";
import { Screen } from "../../../components/Screen";
import { SectionTitle } from "../../../components/SectionTitle";
import { InfoCard } from "../../../components/InfoCard";
import { events } from "../../../data/mock";
import { Announcement, getAnnouncements } from "../../../src/services/api";
import { colors } from "../../../theme/colors";
import { router } from "expo-router";

export default function HomeScreen() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  useEffect(() => { getAnnouncements({ limit: 2 }).then(result => setAnnouncements(result.items)).catch(() => setAnnouncements([])); }, []);
  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <View><Text style={styles.greeting}>CAMPUS COMMUNITY</Text><Text style={styles.heading}>Hello, Student 👋</Text><Text style={styles.sub}>Find your people. Explore your campus.</Text></View>
        <Pressable style={styles.bell}><Bell color={colors.navy} size={21}/><View style={styles.dot}/></Pressable>
      </View>
      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>YOUR CAMPUS, CONNECTED</Text>
        <Text style={styles.heroTitle}>Make campus life{"\n"}more meaningful.</Text>
        <Text style={styles.heroText}>Discover communities, events and opportunities in one place.</Text>
        <View style={styles.heroPill}><Text style={styles.heroPillText}>Explore what's happening  →</Text></View>
      </View>
      <SectionTitle title="Explore campus" action="View all"/>
      <View style={styles.grid}>
        <InfoCard title="Clubs" subtitle="Find your community" color={colors.lightGreen} icon={<Users color={colors.navy} size={21}/>} onPress={() => router.push("/(student)/(tabs)/clubs")}/>
        <InfoCard title="Events" subtitle="What's happening" color={colors.cyan} icon={<CalendarDays color={colors.navy} size={21}/>} onPress={() => router.push("/(student)/(tabs)/events")}/>
      </View>
      <View style={styles.grid}>
        <InfoCard title="Resources" subtitle="Learn and share" color={colors.lavender} icon={<BookOpen color={colors.navy} size={21}/>} onPress={() => router.push("/(student)/(tabs)/resources" as never)}/>
        <InfoCard title="Discussions" subtitle="Ask and connect" color="#EBCB9A" icon={<MessageCircle color={colors.navy} size={21}/>} onPress={() => router.push("/(student)/(tabs)/discussions" as never)}/>
      </View>
      <Pressable onPress={() => router.push("/(student)/(tabs)/announcements" as never)}><SectionTitle title="Latest announcements" action="See all"/></Pressable>
      {announcements.map(item => (
        <Pressable key={item.id} style={styles.announcement} onPress={() => router.push("/(student)/(tabs)/announcements" as never)}>
          <View style={[styles.announcementMark, { backgroundColor: colors.lightGreen }]}><Megaphone color={colors.navy} size={19}/></View>
          <View style={{ flex: 1, gap: 4 }}><Text style={styles.category}>{item.category.toUpperCase()} · {new Date(item.publishedAt || item.createdAt).toLocaleDateString()}</Text><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardBody} numberOfLines={2}>{item.body}</Text></View>
          <ArrowRight color={colors.muted} size={17}/>
        </Pressable>
      ))}
      {announcements.length === 0 && <Text style={styles.cardBody}>No announcements at the moment.</Text>}
      <SectionTitle title="Upcoming events" action="See all"/>
      {events.slice(0, 2).map(item => (
        <View key={item.id} style={styles.event}>
          <View style={[styles.dateBox, { backgroundColor: item.color }]}><Text style={styles.dateText}>{item.date.split(" ")[0]}</Text><Text style={styles.monthText}>{item.date.split(" ")[1]}</Text></View>
          <View style={{ flex: 1, gap: 4 }}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardBody}>{item.time} · {item.venue}</Text><Text style={styles.category}>{item.club}</Text></View>
        </View>
      ))}
      <Text style={styles.disclaimer}>Preview content · Connected campus data will appear after backend integration.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 20, paddingTop: 12 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  greeting: { fontSize: 10, letterSpacing: 2, color: "#526A8D", fontWeight: "800" },
  heading: { color: colors.navy, fontSize: 25, fontWeight: "900", marginTop: 5 },
  sub: { color: colors.muted, fontSize: 12, marginTop: 5 },
  bell: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  dot: { position: "absolute", width: 8, height: 8, borderRadius: 4, backgroundColor: "#E46A68", top: 9, right: 10 },
  hero: { backgroundColor: colors.navy, borderRadius: 24, padding: 22, gap: 10, overflow: "hidden" },
  heroEyebrow: { color: colors.lightGreen, fontSize: 10, letterSpacing: 1.8, fontWeight: "800" },
  heroTitle: { color: colors.white, fontSize: 25, lineHeight: 31, fontWeight: "900" },
  heroText: { color: "#D5DFEF", fontSize: 12, lineHeight: 19, maxWidth: 260 },
  heroPill: { alignSelf: "flex-start", backgroundColor: colors.lightGreen, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 30, marginTop: 4 },
  heroPillText: { color: colors.navy, fontWeight: "800", fontSize: 11 },
  grid: { flexDirection: "row", gap: 12 },
  announcement: { backgroundColor: colors.white, borderRadius: 18, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  announcementMark: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  category: { color: "#64748B", fontSize: 9, fontWeight: "800", letterSpacing: 0.8 },
  cardTitle: { color: colors.navy, fontSize: 14, fontWeight: "800" },
  cardBody: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  event: { backgroundColor: colors.white, borderRadius: 18, padding: 14, flexDirection: "row", alignItems: "center", gap: 13 },
  dateBox: { width: 50, height: 56, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  dateText: { color: colors.navy, fontSize: 19, fontWeight: "900" },
  monthText: { color: colors.navy, fontSize: 10, fontWeight: "700" },
  disclaimer: { color: "#9AA5B5", fontSize: 10, textAlign: "center", marginTop: 4 },
});

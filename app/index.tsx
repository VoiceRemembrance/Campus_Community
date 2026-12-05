import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { GraduationCap, Users, CalendarDays, Megaphone } from "lucide-react-native";
import { colors } from "../theme/colors";

export default function WelcomeScreen() {
  return (
    <LinearGradient colors={[colors.navy, "#3159C8", "#EEF3FF"]} locations={[0, 0.57, 1]} style={styles.container}>
      <View style={styles.brand}>
        <View style={styles.logo}>
          <GraduationCap color={colors.white} size={70} strokeWidth={1.6} />
        </View>
        <Text style={styles.brandName}>Campus Community</Text>
        <Text style={styles.brandSub}>CENTRE</Text>
        <View style={styles.miniFeatures}>
          <View style={styles.feature}><Users color="#EAF0FF" size={16}/><Text style={styles.featureText}>Clubs</Text></View>
          <View style={styles.feature}><CalendarDays color="#EAF0FF" size={16}/><Text style={styles.featureText}>Events</Text></View>
          <View style={styles.feature}><Megaphone color="#EAF0FF" size={16}/><Text style={styles.featureText}>Updates</Text></View>
        </View>
      </View>
      <View style={styles.bottom}>
        <Text style={styles.heading}>Your Campus.{"\n"}Your Community.</Text>
        <Text style={styles.description}>Discover clubs, participate in events, explore opportunities and stay connected with your campus.</Text>
        <Pressable style={styles.button} onPress={() => router.push("/(auth)/login")}>
          <Text style={styles.buttonText}>Get Started</Text>
        </Pressable>
        <Pressable onPress={() => router.push("/(auth)/register")}>
          <Text style={styles.link}>New here? Create an account</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "space-between", paddingHorizontal: 26, paddingTop: 76, paddingBottom: 34 },
  brand: { alignItems: "center", paddingTop: 28 },
  logo: { width: 124, height: 124, borderRadius: 38, backgroundColor: "rgba(255,255,255,0.13)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.22)" },
  brandName: { color: colors.white, fontSize: 25, fontWeight: "800", marginTop: 18 },
  brandSub: { color: colors.lightGreen, fontSize: 11, letterSpacing: 5, marginTop: 5, fontWeight: "700" },
  miniFeatures: { flexDirection: "row", gap: 22, marginTop: 32 },
  feature: { flexDirection: "row", alignItems: "center", gap: 6 },
  featureText: { color: "#EAF0FF", fontSize: 12, fontWeight: "600" },
  bottom: { gap: 16 },
  heading: { color: colors.navy, fontSize: 35, lineHeight: 42, fontWeight: "900" },
  description: { color: "#34445D", fontSize: 14, lineHeight: 22 },
  button: { backgroundColor: "#3159E8", minHeight: 54, borderRadius: 16, alignItems: "center", justifyContent: "center", marginTop: 8 },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: "800" },
  link: { textAlign: "center", color: colors.navy, fontWeight: "700", fontSize: 13, padding: 8 },
});

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowUpRight } from "lucide-react-native";
import { colors } from "../theme/colors";
import { radius } from "../theme/spacing";

export function InfoCard({
  title, subtitle, color, icon, onPress,
}: {
  title: string; subtitle: string; color: string; icon: React.ReactNode; onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, { backgroundColor: color }, pressed && { opacity: 0.85 }]}>
      <View style={styles.top}>
        <View style={styles.icon}>{icon}</View>
        <ArrowUpRight size={18} color={colors.navy} />
      </View>
      <View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 132, borderRadius: radius.lg, padding: 16, justifyContent: "space-between", flex: 1 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  icon: { width: 38, height: 38, borderRadius: 13, backgroundColor: "rgba(25,41,67,0.10)", alignItems: "center", justifyContent: "center" },
  title: { color: colors.navy, fontSize: 16, fontWeight: "800" },
  subtitle: { color: "#41516A", fontSize: 11, marginTop: 4 },
});

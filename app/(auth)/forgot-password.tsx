import React, { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { Link } from "expo-router";
import { Screen } from "../../components/Screen";
import { PrimaryButton } from "../../components/PrimaryButton";
import { colors } from "../../theme/colors";
import { radius } from "../../theme/spacing";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  return (
    <Screen contentStyle={styles.content}>
      <Link href="/(auth)/login" style={styles.back}>‹  Back to login</Link>
      <View style={styles.intro}>
        <Text style={styles.eyebrow}>ACCOUNT RECOVERY</Text>
        <Text style={styles.title}>Forgot your{"\n"}password?</Text>
        <Text style={styles.subtitle}>Enter your email address. We'll add the secure recovery flow when the backend is ready.</Text>
      </View>
      <Text style={styles.label}>Email address</Text>
      <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" style={styles.input}/>
      <PrimaryButton title="Continue" onPress={() => Alert.alert("Preview mode", "Password recovery is not connected yet.")}/>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { backgroundColor: colors.white, paddingTop: 12 },
  back: { color: colors.navy, fontSize: 15, fontWeight: "700" },
  intro: { marginTop: 42, marginBottom: 28, gap: 10 },
  eyebrow: { color: "#4264D8", fontWeight: "800", letterSpacing: 2, fontSize: 11 },
  title: { color: colors.navy, fontSize: 36, fontWeight: "900", lineHeight: 42 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  label: { color: colors.navy, fontWeight: "700", fontSize: 13, marginBottom: 9 },
  input: { minHeight: 54, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 15, color: colors.navy, marginBottom: 20 },
});

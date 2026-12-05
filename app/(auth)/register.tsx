import React, { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { Link, router } from "expo-router";
import { Screen } from "../../components/Screen";
import { PrimaryButton } from "../../components/PrimaryButton";
import { colors } from "../../theme/colors";
import { radius } from "../../theme/spacing";
import { register as apiRegister } from "../../src/services/api";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleRegister() {
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email.trim()) || password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      Alert.alert("Check your details", "Enter your name, a valid email and a password of at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) { Alert.alert("Check your details", "Passwords do not match."); return; }
    if (isLoading) return;
    try { setIsLoading(true); await apiRegister(name.trim(), email.trim().toLowerCase(), password); router.replace("/(student)/(tabs)/home"); }
    catch (error) { Alert.alert("Registration failed", error instanceof Error ? error.message : "Please try again."); }
    finally { setIsLoading(false); }
  }

  return (
    <Screen contentStyle={styles.content}>
      <Link href="/(auth)/login" style={styles.back}>‹  Back to login</Link>
      <View style={styles.intro}>
        <Text style={styles.eyebrow}>JOIN THE COMMUNITY</Text>
        <Text style={styles.title}>Create your{"\n"}account.</Text>
        <Text style={styles.subtitle}>Use any valid email address to get started.</Text>
      </View>
      <View style={styles.form}>
        <Text style={styles.label}>Full name</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Your full name" style={styles.input} placeholderTextColor="#9AA5B5"/>
        <Text style={styles.label}>Email address</Text>
        <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" style={styles.input} placeholderTextColor="#9AA5B5"/>
        <Text style={styles.label}>Password</Text>
        <TextInput value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureTextEntry style={styles.input} placeholderTextColor="#9AA5B5"/>
        <Text style={styles.label}>Confirm password</Text>
        <TextInput value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Re-enter your password" secureTextEntry style={styles.input} placeholderTextColor="#9AA5B5"/>
        <PrimaryButton title={isLoading ? "Creating Account..." : "Create Account"} onPress={handleRegister}/>
      </View>
      <Text style={styles.note}>By continuing, you agree to the platform's terms and community guidelines.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { backgroundColor: colors.white, paddingTop: 12 },
  back: { color: colors.navy, fontSize: 15, fontWeight: "700" },
  intro: { marginTop: 36, gap: 10 },
  eyebrow: { color: "#4264D8", fontWeight: "800", letterSpacing: 2, fontSize: 11 },
  title: { color: colors.navy, fontSize: 36, fontWeight: "900", lineHeight: 42 },
  subtitle: { color: colors.muted, fontSize: 14 },
  form: { marginTop: 28, gap: 12 },
  label: { color: colors.navy, fontWeight: "700", fontSize: 13, marginTop: 4 },
  input: { minHeight: 54, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 15, color: colors.navy, fontSize: 14 },
  note: { color: colors.muted, fontSize: 11, lineHeight: 18, marginTop: 20, textAlign: "center" },
});

import React, { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Link } from "expo-router";
import { Screen } from "../../components/Screen";
import { PrimaryButton } from "../../components/PrimaryButton";
import { colors } from "../../theme/colors";
import { radius } from "../../theme/spacing";
import { requestPasswordReset, resetPassword } from "../../src/services/api";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const params = useLocalSearchParams<{ token?: string }>();
  React.useEffect(() => { if (params.token) setToken(params.token); }, [params.token]);
  async function submitEmail() {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { Alert.alert("Check your email", "Enter a valid email address."); return; }
    try { setIsLoading(true); await requestPasswordReset(email.trim().toLowerCase()); Alert.alert("Check your email", "If an account exists for that address, password reset instructions have been sent."); }
    catch (e) { Alert.alert("Unable to continue", e instanceof Error ? e.message : "Please try again."); }
    finally { setIsLoading(false); }
  }
  async function submitReset() {
    if (!token.trim() || password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password) || password !== confirmPassword) { Alert.alert("Check your details", "Enter a valid reset token and matching password (at least 8 characters, including a letter and number)."); return; }
    try { setIsLoading(true); await resetPassword(token.trim(), password); Alert.alert("Password updated", "You can now sign in with your new password."); }
    catch (e) { Alert.alert("Reset failed", e instanceof Error ? e.message : "Please request a new reset link."); }
    finally { setIsLoading(false); }
  }
  return (
    <Screen contentStyle={styles.content}>
      <Link href="/(auth)/login" style={styles.back}>‹  Back to login</Link>
      <View style={styles.intro}>
        <Text style={styles.eyebrow}>ACCOUNT RECOVERY</Text>
        <Text style={styles.title}>Forgot your{"\n"}password?</Text>
        <Text style={styles.subtitle}>Enter your email to receive a secure, time-limited password reset link.</Text>
      </View>
      <Text style={styles.label}>Email address</Text>
      <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" style={styles.input}/>
      <PrimaryButton title={isLoading ? "Sending..." : "Send reset link"} onPress={submitEmail}/>
      <Text style={styles.label}>Reset token</Text>
      <TextInput value={token} onChangeText={setToken} placeholder="Paste token from reset link" autoCapitalize="none" style={styles.input}/>
      <Text style={styles.label}>New password</Text>
      <TextInput value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureTextEntry style={styles.input}/>
      <Text style={styles.label}>Confirm new password</Text>
      <TextInput value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Re-enter password" secureTextEntry style={styles.input}/>
      <PrimaryButton title={isLoading ? "Updating..." : "Reset password"} onPress={submitReset}/>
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

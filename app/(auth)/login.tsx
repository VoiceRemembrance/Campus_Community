
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Link, router } from "expo-router";
import { LockKeyhole, Mail } from "lucide-react-native";

import { Screen } from "../../components/Screen";
import { PrimaryButton } from "../../components/PrimaryButton";
import { colors } from "../../theme/colors";
import { radius } from "../../theme/spacing";
import { login as apiLogin } from "../../src/services/api";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

 async function handleLogin() {
  if (!email.trim() || !password) {
    Alert.alert(
      "Missing information",
      "Enter your email and password to continue."
    );
    return;
  }

  if (isLoading) return;

  try {
    setIsLoading(true);

    const user = await apiLogin(
      email.trim().toLowerCase(),
      password
    );

    if (user.role === "ADMIN") {
      router.replace("/(admin)/dashboard");
    } else {
      router.replace("/(student)/(tabs)/home");
    }
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to sign in. Please try again.";

    Alert.alert("Sign in failed", message);
  } finally {
    setIsLoading(false);
  }
}

  return (
    <Screen contentStyle={styles.content}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>‹  Back</Text>
      </Pressable>

      <View style={styles.intro}>
        <Text style={styles.eyebrow}>WELCOME BACK</Text>

        <Text style={styles.title}>
          Sign in to{"\n"}your campus.
        </Text>

        <Text style={styles.subtitle}>
          Connect with your campus community.
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Email address</Text>

        <View style={styles.inputWrap}>
          <Mail size={19} color={colors.muted} />

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#9AA5B5"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
        </View>

        <Text style={styles.label}>Password</Text>

        <View style={styles.inputWrap}>
          <LockKeyhole size={19} color={colors.muted} />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor="#9AA5B5"
            secureTextEntry
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        <Link
          href="/(auth)/forgot-password"
          style={styles.forgot}
        >
          Forgot password?
        </Link>

        <PrimaryButton
          title={isLoading ? "Signing In..." : "Sign In"}
          onPress={handleLogin}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Don't have an account?{" "}
        </Text>

        <Link
          href="/(auth)/register"
          style={styles.footerLink}
        >
          Create account
        </Link>
      </View>

      <Text style={styles.note}>
        Secure authentication · Campus Community Centre
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    backgroundColor: colors.white,
    paddingTop: 12,
  },
  back: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: "700",
  },
  intro: {
    marginTop: 42,
    gap: 10,
  },
  eyebrow: {
    color: "#4264D8",
    fontWeight: "800",
    letterSpacing: 2,
    fontSize: 11,
  },
  title: {
    color: colors.navy,
    fontSize: 36,
    fontWeight: "900",
    lineHeight: 42,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
  },
  form: {
    marginTop: 34,
    gap: 12,
  },
  label: {
    color: colors.navy,
    fontWeight: "700",
    fontSize: 13,
    marginTop: 6,
  },
  inputWrap: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 10,
  },
  input: {
    flex: 1,
    color: colors.navy,
    fontSize: 14,
  },
  forgot: {
    color: "#4264D8",
    textAlign: "right",
    fontWeight: "700",
    marginVertical: 5,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 34,
  },
  footerText: {
    color: colors.muted,
    fontSize: 13,
  },
  footerLink: {
    color: "#4264D8",
    fontSize: 13,
    fontWeight: "800",
  },
  note: {
    color: "#9AA5B5",
    textAlign: "center",
    fontSize: 11,
    marginTop: 22,
  },
});

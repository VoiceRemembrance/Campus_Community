import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../theme/colors";
import { radius } from "../theme/spacing";

export function PrimaryButton({
  title, onPress, loading = false, disabled = false,
}: {
  title: string; onPress: () => void; loading?: boolean; disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dim]}
    >
      {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.text}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 54, borderRadius: radius.md, backgroundColor: "#3159D9", alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  text: { color: colors.white, fontSize: 16, fontWeight: "800" },
  dim: { opacity: 0.72 },
});

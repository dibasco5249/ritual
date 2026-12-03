import React from "react";
import {
  Image,
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  StyleSheet,
  useColorScheme,
  ActivityIndicator,
  Platform,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
export const light = {
  bg: "#f4f5f2",
  card: "#ffffff",
  ink: "#172620",
  muted: "#647069",
  line: "#e0e5df",
  accent: "#244c3e",
  tint: "#e8eee9",
  sage: "#63725a",
};
const dark = {
  bg: "#18221e",
  card: "#223129",
  ink: "#f5f0e6",
  muted: "#bbb8ad",
  line: "#42473e",
  accent: "#b4d6c0",
  tint: "#2b4034",
  sage: "#adbca0",
};
export function useTheme() {
  return useColorScheme() === "dark" ? dark : light;
}
export const serif = Platform.OS === "ios" ? "Georgia" : "serif";
export function Txt({
  children,
  size = 15,
  muted = false,
  serif: editorial = false,
  style,
  ...props
}: React.ComponentProps<typeof Text> & {
  size?: number;
  muted?: boolean;
  serif?: boolean;
}) {
  const t = useTheme();
  return (
    <Text
      {...props}
      style={[
        {
          color: muted ? t.muted : t.ink,
          fontSize: size,
          lineHeight: size * 1.4,
          fontFamily: undefined,
          fontWeight: editorial ? "600" : "400",
          letterSpacing: editorial ? -0.6 : 0,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Label({ children }: { children: React.ReactNode }) {
  return (
    <Txt
      size={10}
      muted
      style={{
        letterSpacing: 1.2,
        fontWeight: "700",
        textTransform: "uppercase",
      }}
    >
      {children}
    </Txt>
  );
}
export function Screen({
  children,
  title,
  eyebrow,
  back = false,
  right,
}: {
  children?: React.ReactNode;
  title?: string;
  eyebrow?: string;
  back?: boolean;
  right?: React.ReactNode;
}) {
  const t = useTheme();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: t.bg }}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 48,
          width: "100%",
          maxWidth: 620,
          alignSelf: "center",
          gap: 18,
        }}
      >
        {back && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace("/")
            }
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Ionicons name="arrow-back" size={24} color={t.ink} />
          </Pressable>
        )}
        {(title || eyebrow) && (
          <View style={styles.row}>
            <View style={{ flex: 1, gap: 6 }}>
              {eyebrow && <Label>{eyebrow}</Label>}
              {title && (
                <Txt serif size={30} style={{ letterSpacing: -1 }}>
                  {title}
                </Txt>
              )}
            </View>
            {right}
          </View>
        )}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: t.card,
          borderColor: t.line,
          borderWidth: 1,
          borderRadius: 20,
          padding: 20,
          gap: 12,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
  busy = false,
  icon,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  busy?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy }}
      accessibilityLabel={title}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 50,
        borderRadius: 12,
        paddingHorizontal: 18,
        paddingVertical: 13,
        backgroundColor: secondary ? "transparent" : t.accent,
        borderWidth: 1,
        borderColor: secondary ? t.line : t.accent,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      {busy ? (
        <ActivityIndicator color={t.ink} />
      ) : (
        <>
          {icon && (
            <Ionicons name={icon} size={18} color={secondary ? t.ink : t.bg} />
          )}
          <Txt
            size={14}
            style={{ fontWeight: "600", color: secondary ? t.ink : t.bg }}
          >
            {title}
          </Txt>
        </>
      )}
    </Pressable>
  );
}
export function Chip({
  label,
  selected = false,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        minHeight: 44,
        paddingVertical: 11,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: selected ? t.accent : t.line,
        backgroundColor: selected ? t.tint : "transparent",
      }}
    >
      <Txt size={12} style={{ fontWeight: selected ? "700" : "400" }}>
        {label}
      </Txt>
    </Pressable>
  );
}
export function Field({
  label,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={t.muted}
        {...props}
        style={[
          {
            color: t.ink,
            borderWidth: 1,
            borderColor: t.line,
            backgroundColor: t.card,
            borderRadius: 10,
            padding: 14,
            minHeight: 50,
            fontSize: 16,
          },
          props.style,
        ]}
      />
    </View>
  );
}
export function Meter({ value, label }: { value: number; label: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 7 }}>
      <View style={styles.row}>
        <Txt size={13}>{label}</Txt>
        <Txt size={13} muted>
          {value}%
        </Txt>
      </View>
      <View style={{ height: 5, backgroundColor: t.line, borderRadius: 5 }}>
        <View
          style={{
            height: 5,
            borderRadius: 5,
            width: `${Math.max(0, Math.min(100, value))}%`,
            backgroundColor: t.sage,
          }}
        />
      </View>
    </View>
  );
}
export function Notice({ text }: { text: string }) {
  return (
    <Card>
      <Txt size={13} muted>
        {text}
      </Txt>
    </Card>
  );
}
export function Bottle({
  color = "#819387",
  label = "",
  large = false,
  photo,
  fragranceId,
}: {
  color?: string;
  label?: string;
  large?: boolean;
  photo?: string;
  fragranceId?: string;
}) {
  const t = useTheme();
  const bundled =
    fragranceId === "santal"
      ? require("../../assets/photos/santal33.jpg")
      : undefined;
  const [failed, setFailed] = React.useState<string | undefined>();
  return (
    <View
      accessible
      accessibilityLabel={label || "Fragrance photo"}
      style={{
        width: large ? 142 : 64,
        height: large ? 180 : 80,
        borderRadius: 14,
        overflow: "hidden",
        backgroundColor: t.tint,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {(photo && failed !== photo) || bundled ? (
        <Image
          source={photo && failed !== photo ? { uri: photo } : bundled}
          resizeMode="cover"
          onError={() => setFailed(photo)}
          style={{ width: "100%", height: "100%" }}
        />
      ) : (
        <>
          <Ionicons name="flask-outline" size={large ? 42 : 25} color={color} />
          <Text
            style={{
              color: t.muted,
              fontSize: large ? 11 : 9,
              marginTop: 8,
              textAlign: "center",
              paddingHorizontal: 8,
            }}
            numberOfLines={2}
          >
            {large ? label || "Your fragrance" : "NO PHOTO"}
          </Text>
        </>
      )}
    </View>
  );
}
export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  section: { gap: 12 },
});

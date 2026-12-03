import React from "react";
import { Image, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import { recommend } from "../domain/engine";
import {
  Screen,
  Txt,
  Label,
  Card,
  Button,
  Chip,
  styles,
  useTheme,
  Notice,
} from "../components/ui";
import DailyDashboard from "../components/DailyDashboard";
export default function Today() {
  const { state, dispatch, all, error } = useStore();
  const t = useTheme();
  const rec = recommend(state, all)[0];
  const names = rec?.items
    .map((i) => all.find((f) => f.id === i.fragranceId)?.name)
    .join(" + ");
  const enabled = Object.values(state.profile.notifications).filter(
    Boolean,
  ).length;
  return (
    <Screen
      eyebrow="RITUAL"
      title={
        state.profile.name
          ? `Today, ${state.profile.name}`
          : "Your day, your scent."
      }
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => router.push("/profile")}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: t.card,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="person-outline" size={20} color={t.ink} />
        </Pressable>
      }
    >
      {state.demo && <Notice text="Sample wardrobe · Demo mode" />}
      {!!error && <Notice text={error} />}
      {!!state.routine.weatherError && (
        <Notice text={state.routine.weatherError} />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Edit weather and context"
        onPress={() => router.push("/context")}
        style={[styles.row, { paddingVertical: 6 }]}
      >
        <Ionicons name="partly-sunny-outline" size={21} color={t.accent} />
        <View style={{ flex: 1 }}>
          <Txt size={14}>
            {Math.round((state.context.temperature * 9) / 5 + 32)}°F ·{" "}
            {state.context.city}
          </Txt>
          <Txt size={12} muted>
            {state.context.weatherSource === "Live"
              ? state.context.conditions
              : "Set your weather"}{" "}
            · {state.context.indoors ? "Indoors" : "Outdoors"}
          </Txt>
        </View>
        <Ionicons name="chevron-forward" size={17} color={t.muted} />
      </Pressable>
      <View
        style={{
          borderRadius: 22,
          overflow: "hidden",
          backgroundColor: t.card,
        }}
      >
        <Image
          source={require("../../assets/photos/ritual-editorial.jpg")}
          accessibilityLabel="A sunlit collection of fragrances"
          style={{ width: "100%", height: 190 }}
          resizeMode="cover"
        />
        <View style={{ padding: 20, gap: 12 }}>
          <Label>FROM YOUR WARDROBE</Label>
          <Txt serif size={27}>
            {rec ? "Your pick for today" : "Find your first scent"}
          </Txt>
          {rec ? (
            <>
              <Txt size={18} style={{ fontWeight: "600" }}>
                {names}
              </Txt>
              <Txt muted size={13}>
                {state.context.occasion} · {rec.longevity.join("–")} hours
                estimated wear
                {rec.items.length > 1 ? " · Layering suggestion" : ""}
              </Txt>
              <Button
                title="View recommendation"
                icon="arrow-forward"
                onPress={() => router.push("/recommendation")}
              />
            </>
          ) : (
            <>
              <Txt muted>
                {state.context.occasion === "Gym"
                  ? "Going fragrance-free is a good option for shared workout spaces."
                  : "Add the fragrances you own to get a personal suggestion."}
              </Txt>
              <Button
                title="Explore my wardrobe"
                onPress={() => router.push("/wardrobe")}
              />
            </>
          )}
        </View>
      </View>
      <View style={{ gap: 12 }}>
        <View style={styles.row}>
          <Txt serif size={18}>
            What are your plans?
          </Txt>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Style my outfit"
            onPress={() => router.push("/context")}
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Txt size={13} style={{ color: t.accent, fontWeight: "600" }}>
              Edit details ↗
            </Txt>
          </Pressable>
        </View>
        <View style={styles.wrap}>
          {["Casual", "Office", "Class", "Date", "Dinner", "Party"].map((o) => (
            <Chip
              key={o}
              label={o}
              selected={state.context.occasion === o}
              onPress={() =>
                dispatch({ type: "context", patch: { occasion: o } })
              }
            />
          ))}
        </View>
      </View>
      <DailyDashboard />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Location & daily reminders"
        onPress={() => router.push("/routine")}
      >
        <Card>
          <View style={styles.row}>
            <View
              style={{
                width: 42,
                height: 42,
                backgroundColor: t.tint,
                borderRadius: 13,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="notifications-outline"
                size={21}
                color={t.accent}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Txt style={{ fontWeight: "600" }}>
                {enabled ? "Your reminders" : "Make it a daily habit"}
              </Txt>
              <Txt size={12} muted>
                {enabled
                  ? `${enabled} reminder types enabled · Manage`
                  : "Morning picks, scent checks & evening plans"}
              </Txt>
            </View>
            <Ionicons name="chevron-forward" size={17} color={t.muted} />
          </View>
        </Card>
      </Pressable>
    </Screen>
  );
}

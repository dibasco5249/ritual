import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useStore } from "../state/Store";
import { Rating } from "../domain/types";
import {
  Screen,
  Txt,
  Label,
  Card,
  Button,
  Chip,
  Field,
  styles,
  useTheme,
} from "../components/ui";
export default function Rate() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch, all } = useStore();
  const wear = state.wears.find((w) => w.id === id);
  const t = useTheme();
  const [r, setR] = useState<Rating>(wear?.rating || { stars: 0, note: "" });
  const patch = (p: Partial<Rating>) => setR({ ...r, ...p });
  if (!wear) return <Screen back title="Wear not found." />;
  return (
    <Screen
      back
      eyebrow="EVERY WEAR TEACHES US SOMETHING"
      title="How did it hit?"
    >
      <Card>
        <Txt serif size={23}>
          {wear.recommendation.items
            .map((i) => all.find((p) => p.id === i.fragranceId)?.name)
            .join(" × ")}
        </Txt>
        <Txt muted>
          {wear.recommendation.context.occasion} ·{" "}
          {new Date(wear.at).toLocaleDateString()}
        </Txt>
      </Card>
      <View accessibilityRole="radiogroup" style={styles.row}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: r.stars === n }}
            accessibilityLabel={`${n} star${n > 1 ? "s" : ""}`}
            key={n}
            onPress={() => patch({ stars: n })}
            style={{
              minWidth: 44,
              minHeight: 52,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Txt size={37} style={{ color: n <= r.stars ? t.accent : t.muted }}>
              {n <= r.stars ? "★" : "☆"}
            </Txt>
          </Pressable>
        ))}
      </View>
      <Label>Would you wear this again?</Label>
      <View style={styles.wrap}>
        {(["Definitely", "Maybe", "No"] as const).map((x) => (
          <Chip
            key={x}
            label={x}
            selected={r.again === x}
            onPress={() => patch({ again: x })}
          />
        ))}
      </View>
      <Label>Projection</Label>
      <View style={styles.wrap}>
        {(["Too weak", "Perfect", "Too strong"] as const).map((x) => (
          <Chip
            key={x}
            label={x}
            selected={r.projection === x}
            onPress={() => patch({ projection: x })}
          />
        ))}
      </View>
      <Label>How long did you notice it?</Label>
      <View style={styles.wrap}>
        {[
          [1, "<2h"],
          [3, "2–4h"],
          [5, "4–6h"],
          [7, "6–8h"],
          [9, "8h+"],
        ].map(([n, label]) => (
          <Chip
            key={n}
            label={String(label)}
            selected={r.longevity === n}
            onPress={() => patch({ longevity: Number(n) })}
          />
        ))}
      </View>
      <Label>Compliments (self-reported)</Label>
      <View style={styles.wrap}>
        {[0, 1, 2, 3].map((n) => (
          <Chip
            key={n}
            label={n === 3 ? "3+" : String(n)}
            selected={r.compliments === n}
            onPress={() => patch({ compliments: n })}
          />
        ))}
      </View>
      <Label>Occasion fit (optional)</Label>
      <View style={styles.wrap}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Chip
            key={n}
            label={String(n)}
            selected={r.fit === n}
            onPress={() => patch({ fit: n })}
          />
        ))}
      </View>
      <Field
        label="A note for next time"
        multiline
        placeholder="Too sweet indoors? Fewer sprays next time?"
        value={r.note}
        onChangeText={(note) => patch({ note })}
      />
      <Button
        title="Save rating & refine my DNA"
        disabled={!r.stars}
        onPress={() => {
          dispatch({ type: "rate", id, rating: r });
          router.replace("/profile");
        }}
      />
      <Txt muted size={12}>
        Your weather, outfit and application details are saved with this wear. A
        single rating nudges your profile; it never defines it.
      </Txt>
    </Screen>
  );
}

import { brand } from "../config/brand";
import React, { useState, useRef } from "react";
import { View, Share, Platform } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useStore } from "../state/Store";
import { recommend } from "../domain/engine";
import { reapplyAt } from "../domain/routine";
import { Recommendation } from "../domain/types";
import { chosenFragrance } from "../domain/wear";
import {
  Screen,
  Txt,
  Label,
  Card,
  Button,
  Bottle,
  styles,
  Notice,
  useTheme,
} from "../components/ui";

export default function RecommendationScreen() {
  const { combo, bottle } = useLocalSearchParams<{
    combo?: string;
    bottle?: string;
  }>();
  const { state, dispatch, all } = useStore();
  const t = useTheme();
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const capture = useRef<View>(null);
  const list = recommend(state, all);
  const custom = state.combinations.find((c) => c.id === combo);
  const r: Recommendation | undefined = bottle
    ? chosenFragrance(state, all, bottle)
    : custom
      ? {
          id: custom.id,
          items: custom.items,
          score: 0,
          compatibility: 0,
          reasons: [
            "A combination you created. Start lightly and adjust based on your experience.",
          ],
          context: state.context,
          projection: "Variable",
          longevity: [3, 6],
          source: "Custom",
        }
      : list[index % Math.max(1, list.length)];
  if (!r)
    return (
      <Screen back title="A pause for your senses.">
        <Txt muted>
          {state.context.occasion === "Gym"
            ? "We suggest going fragrance-free in shared workout spaces."
            : "Add a bottle or adjust your scent exclusions to find a match."}
        </Txt>
        <Button
          title="Open wardrobe"
          onPress={() => router.replace("/wardrobe")}
        />
      </Screen>
    );
  const share = async () => {
    try {
      if (Platform.OS === "web") {
        await Share.share({
          message: `My ${brand.name} scent: ${r.items.map((i) => all.find((p) => p.id === i.fragranceId)?.name).join(" × ")}. ${r.source === "Stylist" ? `${r.score}% personal recommendation score.` : ""}`,
        });
        return;
      }
      const { captureRef } = await import("react-native-view-shot");
      const Sharing = await import("expo-sharing");
      const uri = await captureRef(capture, { format: "png", quality: 1 });
      await Sharing.shareAsync(uri, { mimeType: "image/png" });
      const { File } = await import("expo-file-system");
      new File(uri).delete();
    } catch (e) {
      setError(String(e));
    }
  };
  return (
    <Screen
      back
      eyebrow="YOUR SCENT RITUAL"
      title={r.items.length > 1 ? "Better, together." : "One beautiful choice."}
    >
      <View
        ref={capture}
        collapsable={false}
        style={{
          backgroundColor: t.bg,
          padding: 18,
          gap: 18,
          borderRadius: 20,
        }}
      >
        <Label>
          {brand.name.toUpperCase()} ·{" "}
          {state.demo ? "DEMO SCENT" : "PERSONAL SCENT STYLIST"}
        </Label>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            gap: 12,
            paddingVertical: 12,
          }}
        >
          {r.items.map((i) => (
            <Bottle
              key={i.fragranceId}
              fragranceId={i.fragranceId}
              photo={
                state.owned.find((o) => o.fragranceId === i.fragranceId)?.photo
              }
              large
              color={all.find((p) => p.id === i.fragranceId)?.color}
              label={all.find((p) => p.id === i.fragranceId)?.name}
            />
          ))}
        </View>
        {r.items.map((i, n) => (
          <View key={i.fragranceId} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Label>{n === 0 ? "THE FOUNDATION" : "THE FINISHING NOTE"}</Label>
              <Txt serif size={25}>
                {all.find((p) => p.id === i.fragranceId)?.name}
              </Txt>
            </View>
            <Txt size={13}>
              {i.sprays} spray{i.sprays > 1 ? "s" : ""}
            </Txt>
          </View>
        ))}
        {r.source === "Stylist" && (
          <Card style={{ backgroundColor: t.tint, borderWidth: 0 }}>
            <View style={styles.row}>
              <View>
                <Label>PERSONAL MATCH</Label>
                <Txt serif size={42}>
                  {r.score}%
                </Txt>
              </View>
            </View>
            <Txt size={10} muted>
              A recommendation score, not a guaranteed outcome.
            </Txt>
          </Card>
        )}
      </View>
      {r.context.residual !== "Reset" && (
        <Notice text="An earlier fragrance may still be active. Enjoy what you’re wearing; wait or shower before following a new application ritual. No additional sprays are needed right now." />
      )}
      <View style={styles.section}>
        <Label>WHY IT WORKS</Label>
        {r.reasons.map((x) => (
          <Txt key={x} muted>
            {x}
          </Txt>
        ))}
      </View>
      <Card>
        <Label>THE APPLICATION</Label>
        {r.items.map((i, n) => (
          <View key={i.fragranceId} style={{ gap: 6 }}>
            <Txt serif size={21}>
              {n + 1}. {all.find((p) => p.id === i.fragranceId)?.name}
            </Txt>
            <Txt muted size={14}>
              {i.zones.map((z) => `1 spray · ${z.toLowerCase()}`).join("\n")}
            </Txt>
          </View>
        ))}
        <Txt size={12} muted>
          Use separate areas and let each application dry. Follow the product’s
          instructions. Avoid eyes, face, broken or irritated skin. Skip
          fragrance if it causes irritation.
        </Txt>
      </Card>
      <Card>
        <Label>THE WEAR WINDOW</Label>
        <View style={styles.row}>
          <Txt serif size={27}>
            ~{r.longevity.join("–")}h
          </Txt>
          <Txt size={13}>{r.projection}</Txt>
        </View>
        <Txt muted size={12}>
          Estimated performance varies by skin, formula and environment. Check
          around{" "}
          {new Date(
            reapplyAt({
              id: "preview",
              at: new Date(startedAt).toISOString(),
              recommendation: r,
            }),
          ).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
          ; reapply only if needed.
        </Txt>
      </Card>
      {error.length > 0 && <Notice text={error} />}
      <Button
        title={saved ? "Wear saved ✓" : "Wear this today"}
        disabled={saved}
        onPress={() => {
          setStartedAt(Date.now());
          dispatch({ type: "wear", recommendation: r });
          setSaved(true);
        }}
      />
      {saved && (
        <Button
          secondary
          title="Go to my journal"
          onPress={() => router.replace("/journal")}
        />
      )}
      <Button
        secondary
        title="Share my scent card"
        onPress={() => void share()}
      />
      {!custom && !bottle && !saved && (
        <Button
          secondary
          title="Another suggestion"
          onPress={() => {
            dispatch({ type: "skip", id: r.id });
            setIndex(index + 1);
          }}
        />
      )}
    </Screen>
  );
}

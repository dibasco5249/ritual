import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import {
  activeWear,
  eveningContext,
  hasEveningForecast,
} from "../domain/routine";
import { recommend } from "../domain/engine";
import {
  Screen,
  Txt,
  Label,
  Card,
  Button,
  Chip,
  styles,
  Bottle,
} from "../components/ui";
export default function Evening() {
  const { state, dispatch, all } = useStore();
  const [occasion, setOccasion] = useState("Dinner");
  const wearing = activeWear(state);
  const [reset, setReset] = useState(!wearing);
  const context = {
    ...eveningContext(state),
    occasion,
    residual: reset ? ("Reset" as const) : ("Avoid mixing" as const),
    residualIds: reset
      ? []
      : wearing?.recommendation.items.map((i) => i.fragranceId) || [],
  };
  const rec = recommend(state, all, context)[0];
  return (
    <Screen back eyebrow="DAY TO NIGHT" title="Your evening RITUAL.">
      <Txt muted>A fresh plan for tonight, made from what you already own.</Txt>
      <Card>
        <Label>
          {hasEveningForecast(state)
            ? "EVENING FORECAST · 6 PM"
            : "USING YOUR CURRENT WEATHER CONTEXT"}
        </Label>
        <Txt>
          {Math.round((context.temperature * 9) / 5 + 32)}°F ·{" "}
          {context.conditions} · {context.city}
        </Txt>
      </Card>
      <Label>What’s the move tonight?</Label>
      <View style={styles.wrap}>
        {["Dinner", "Date", "Bar", "Party", "Formal", "Home"].map((o) => (
          <Chip
            key={o}
            label={o}
            selected={o === occasion}
            onPress={() => setOccasion(o)}
          />
        ))}
      </View>
      {wearing && (
        <Card>
          <Txt serif size={23}>
            Still wearing your earlier scent?
          </Txt>
          <Txt muted>
            {wearing.recommendation.items
              .map((i) => all.find((f) => f.id === i.fragranceId)?.name)
              .join(" × ")}
          </Txt>
          <Chip
            label="Yes — keep my current scent"
            selected={!reset}
            onPress={() => setReset(false)}
          />
          <Chip
            label="I showered / the scent is gone"
            selected={reset}
            onPress={() => setReset(true)}
          />
        </Card>
      )}
      {rec ? (
        <Card>
          <View
            style={{ flexDirection: "row", gap: 15, justifyContent: "center" }}
          >
            {rec.items.map((i) => (
              <Bottle
                key={i.fragranceId}
                fragranceId={i.fragranceId}
                photo={
                  state.owned.find((o) => o.fragranceId === i.fragranceId)
                    ?.photo
                }
                large
                color={all.find((f) => f.id === i.fragranceId)?.color}
                label={all.find((f) => f.id === i.fragranceId)?.name}
              />
            ))}
          </View>
          <Txt serif size={28}>
            {rec.items
              .map((i) => all.find((f) => f.id === i.fragranceId)?.name)
              .join(" × ")}
          </Txt>
          <Txt muted>
            {reset
              ? "Chosen for your evening plans and scent preferences."
              : "Enjoy the scent you are already wearing. No extra sprays needed."}
          </Txt>
          <Button
            title="See my evening ritual"
            onPress={() => {
              if (reset && wearing) dispatch({ type: "endWears" });
              dispatch({ type: "context", patch: context });
              router.push("/recommendation");
            }}
          />
        </Card>
      ) : (
        <Button
          title="Add a fragrance for tonight"
          onPress={() => router.push("/catalog")}
        />
      )}
      <Button
        secondary
        title="Change weather or outfit"
        onPress={() => router.push("/context")}
      />
    </Screen>
  );
}

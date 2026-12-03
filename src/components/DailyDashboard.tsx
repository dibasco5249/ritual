import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import { activeWear, reapplyAt } from "../domain/routine";
import { Label, Card, Txt, Button, useTheme } from "./ui";
export default function DailyDashboard() {
  const { state, all, dispatch } = useStore();
  const [now, setNow] = useState(() => Date.now());
  const theme = useTheme();
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);
  const wear = activeWear(state, now);
  const time = (at: number) =>
    new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return (
    <View style={{ gap: 16 }}>
      {wear && (
        <Card>
          <Label>ON YOUR SKIN</Label>
          <Txt serif size={24}>
            {wear.recommendation.items
              .map((i) => all.find((f) => f.id === i.fragranceId)?.name)
              .join(" × ")}
          </Txt>
          <Txt muted size={13}>
            Worn at {time(new Date(wear.at).getTime())}.{" "}
            {reapplyAt(wear) > now
              ? `Check your scent around ${time(reapplyAt(wear))}.`
              : "Your estimated scent-check window has arrived."}{" "}
            Only reapply if needed.
          </Txt>
          <Txt muted size={11}>
            Estimate based on this scent’s wear window and the conditions when
            you logged it.
          </Txt>
          <Button
            secondary
            title={wear.rating ? "Update my rating" : "Rate this wear"}
            onPress={() =>
              router.push(`/rate?id=${encodeURIComponent(wear.id)}`)
            }
          />
          <Button
            secondary
            title="I washed it off / scent is gone"
            onPress={() => dispatch({ type: "endWears" })}
          />
        </Card>
      )}
      <Card style={{ backgroundColor: theme.tint }}>
        <Label>THIS EVENING</Label>
        <Txt serif size={23}>
          Going out tonight?
        </Txt>
        <Txt muted>
          Choose a scent for your plans, with your earlier fragrance in mind.
        </Txt>
        <Button
          title="Plan tonight’s scent"
          icon="moon-outline"
          onPress={() => router.push("/evening")}
        />
      </Card>
    </View>
  );
}

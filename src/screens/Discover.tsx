import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import { coverage, nextFive } from "../domain/engine";
import {
  Screen,
  Txt,
  Label,
  Card,
  Button,
  Chip,
  Meter,
  Bottle,
  styles,
  Notice,
} from "../components/ui";
export default function Discover() {
  const { state, all } = useStore();
  const [budget, setBudget] = useState(Infinity);
  const [tier, setTier] = useState("Any");
  const owned = all.filter((p) =>
    state.owned.some((o) => o.fragranceId === p.id),
  );
  const c = coverage(owned);
  const picks = nextFive(state, all, budget, tier);
  return (
    <Screen eyebrow="LESS, BUT BETTER" title="Room for possibility.">
      <Txt muted>
        A collection that feels complete. Not a shelf that feels full.
      </Txt>
      <Card>
        <Meter label="Your wardrobe coverage" value={c.score} />
        {c.slots.map((s) => (
          <View key={s.name} style={styles.row}>
            <Txt size={13}>{s.name}</Txt>
            <Txt size={12} muted>
              {s.count ? "Covered" : "A little room"}
            </Txt>
          </View>
        ))}
        <Txt size={11} muted>
          Coverage = scent roles with at least one suitable bottle, out of six.
          This is a styling heuristic.
        </Txt>
      </Card>
      <View style={styles.section}>
        <Label>YOUR NEXT 5</Label>
        <Txt serif size={27}>
          Build your perfect collection.
        </Txt>
        <View style={styles.wrap}>
          {[Infinity, 50, 100, 200].map((n) => (
            <Chip
              key={n}
              label={n === Infinity ? "Any budget" : `Under $${n}`}
              selected={budget === n}
              onPress={() => setBudget(n)}
            />
          ))}
        </View>
        <View style={styles.wrap}>
          {["Any", "Niche", "Designer", "Affordable", "Inspired by"].map(
            (x) => (
              <Chip
                key={x}
                label={x}
                selected={tier === x}
                onPress={() => setTier(x)}
              />
            ),
          )}
        </View>
      </View>
      <Notice text="Illustrative discovery · No affiliate or sponsored offers are active. Products without verified prices are excluded when a budget is selected." />
      {picks.map((p, i) => (
        <Card key={p.fragrance.id}>
          <View style={styles.row}>
            <Label>
              0{i + 1} / {p.gaps[0] || "EXPLORE YOUR TASTE"}
            </Label>
            <Bottle color={p.fragrance.color} />
          </View>
          <Txt serif size={27}>
            {p.fragrance.name}
          </Txt>
          <Label>{p.fragrance.brand}</Label>
          <Txt muted size={13}>
            {p.gaps.length
              ? `Adds coverage for ${p.gaps.join(", ").toLowerCase()}.`
              : "You already cover these scent roles. Try a sample only if this profile interests you."}
          </Txt>
          <View style={styles.row}>
            <Txt size={13}>
              Coverage {p.before}% → {p.after}%
            </Txt>
            <Txt size={12} muted>
              {"Thoughtful additions"}
            </Txt>
          </View>
          <Txt size={12} muted>
            {p.redundancy}% profile overlap · {p.unlocks} promising pairings
          </Txt>
          {p.redundancy >= 70 && (
            <Notice text="Consider skipping this purchase: it overlaps substantially with a bottle you already own." />
          )}
          <Button
            secondary
            title="Explore this addition"
            onPress={() => router.push(`/offer?id=${p.fragrance.id}`)}
          />
        </Card>
      ))}
      {!picks.length && (
        <Card>
          <Txt serif size={24}>
            No verified matches yet.
          </Txt>
          <Txt muted>
            Try “Any budget” to see illustrative profiles. We won’t invent a
            price to fill this list.
          </Txt>
        </Card>
      )}
      <Button
        secondary
        title="Community scent charts"
        onPress={() => router.push("/community")}
      />
    </Screen>
  );
}

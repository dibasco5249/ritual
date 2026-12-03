import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import { searchCatalog, coverage } from "../domain/engine";
import {
  Screen,
  Txt,
  Label,
  Button,
  Chip,
  Field,
  styles,
  Card,
  Meter,
} from "../components/ui";
import { FragranceRow } from "../components/FragranceRow";
export default function Wardrobe() {
  const { state, all } = useStore();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("All");
  const [limit, setLimit] = useState(20);
  const owned = all.filter((p) =>
    state.owned.some((o) => o.fragranceId === p.id),
  );
  const list = searchCatalog(owned, q).filter(
    (p) =>
      tab !== "Favorites" ||
      state.owned.find((o) => o.fragranceId === p.id)?.favorite,
  );
  return (
    <Screen
      eyebrow="YOUR COLLECTION"
      title="Your wardrobe."
      right={
        <Txt serif size={32}>
          {owned.length.toString().padStart(2, "0")}
        </Txt>
      }
    >
      <Card>
        <Meter label="Occasion coverage" value={coverage(owned).score} />
        <Txt size={12} muted>
          Six everyday scent roles. A smaller, versatile wardrobe can cover them
          all.
        </Txt>
      </Card>
      <View style={styles.wrap}>
        <Button
          title="Add a fragrance"
          icon="add"
          onPress={() => router.push("/catalog")}
        />
        <Button
          secondary
          title="Scan shelf"
          icon="scan"
          onPress={() => router.push("/scan?kind=bottles")}
        />
      </View>
      <Field
        label="Search your wardrobe"
        placeholder="A scent, brand or note…"
        value={q}
        onChangeText={setQ}
      />
      <View style={styles.wrap}>
        {["All", "Favorites"].map((x) => (
          <Chip
            key={x}
            label={x}
            selected={tab === x}
            onPress={() => setTab(x)}
          />
        ))}
      </View>
      <View>
        {list.slice(0, limit).map((p) => (
          <FragranceRow
            key={p.id}
            fragrance={p}
            photo={state.owned.find((o) => o.fragranceId === p.id)?.photo}
            onPress={() => router.push(`/fragrance?id=${p.id}`)}
            action={
              <Txt muted>
                {state.owned.find((o) => o.fragranceId === p.id)?.favorite
                  ? "♥"
                  : "↗"}
              </Txt>
            }
          />
        ))}
        {!list.length && (
          <Txt muted>
            {owned.length
              ? "No matching bottles."
              : "Your collection starts with one bottle. Add a fragrance you already love."}
          </Txt>
        )}
      </View>
      {list.length > limit && (
        <Button
          secondary
          title="Load more"
          onPress={() => setLimit(limit + 20)}
        />
      )}
      <Label>MAKE SOMETHING YOURS</Label>
      <Button
        secondary
        title="Create a personal combination"
        onPress={() => router.push("/combination")}
      />
      {state.combinations.map((c) => (
        <Card key={c.id}>
          <Txt serif size={23}>
            {c.name}
          </Txt>
          <Txt muted>
            {c.items
              .map((i) => all.find((p) => p.id === i.fragranceId)?.name)
              .join(" × ")}
          </Txt>
          <Button
            secondary
            title="Wear this combination"
            onPress={() => router.push(`/recommendation?combo=${c.id}`)}
          />
        </Card>
      ))}
    </Screen>
  );
}

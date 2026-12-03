import React, { useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useStore } from "../state/Store";
import { searchCatalog } from "../domain/engine";
import { FragranceRow } from "../components/FragranceRow";
import { Screen, Field, Button, Txt, Chip, styles } from "../components/ui";
import OnlineFragranceSearch from "../components/OnlineFragranceSearch";
export default function Catalog() {
  const { state, dispatch, all } = useStore();
  const { query } = useLocalSearchParams<{ query?: string }>();
  const [q, setQ] = useState(query || "");
  const [limit, setLimit] = useState(20);
  const visible = all.filter(
    (p) =>
      p.source !== "Illustrative seed" ||
      state.demo ||
      state.owned.some((o) => o.fragranceId === p.id),
  );
  const items = searchCatalog(visible, q);
  const change = (value: string) => {
    setQ(value);
    setLimit(20);
  };
  return (
    <Screen back eyebrow="YOUR FRAGRANCE LIBRARY" title="Find your bottle">
      <Field
        label="Search fragrances"
        placeholder="Try LV Imagination, Creed or Jo Malone…"
        value={q}
        onChangeText={change}
        maxLength={180}
      />
      <View style={styles.wrap}>
        {[
          "Jo Malone",
          "Louis Vuitton",
          "Creed",
          "Dior",
          "Parfums de Marly",
        ].map((name) => (
          <Chip
            key={name}
            label={name}
            selected={q === name}
            onPress={() => change(q === name ? "" : name)}
          />
        ))}
      </View>
      <Txt muted size={12}>
        {items.length} matches · Check the concentration on your bottle. Open a
        profile for notes and sources.
      </Txt>
      {!!q.trim() && <OnlineFragranceSearch query={q} />}
      <View>
        {items.slice(0, limit).map((p) => (
          <FragranceRow
            key={p.id}
            fragrance={p}
            onPress={() => router.push(`/fragrance?id=${p.id}`)}
            action={
              <Button
                secondary
                title={
                  state.owned.some((o) => o.fragranceId === p.id)
                    ? "Added"
                    : "Add"
                }
                disabled={state.owned.some((o) => o.fragranceId === p.id)}
                onPress={() => dispatch({ type: "add", id: p.id })}
              />
            }
          />
        ))}
      </View>
      {!items.length && (
        <Txt muted>
          No match in the saved catalog. Try online lookup or add your bottle
          below.
        </Txt>
      )}
      {items.length > limit && (
        <Button
          secondary
          title="Load more"
          onPress={() => setLimit(limit + 20)}
        />
      )}
      <Button
        secondary
        title="Add a bottle manually"
        onPress={() => router.push("/custom")}
      />
    </Screen>
  );
}

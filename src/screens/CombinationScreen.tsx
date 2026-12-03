import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import { uid } from "../domain/state";
import {
  Screen,
  Field,
  Label,
  Chip,
  Button,
  Notice,
  styles,
  Txt,
} from "../components/ui";
export default function CombinationScreen() {
  const { state, all, dispatch } = useStore();
  const [name, setName] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  return (
    <Screen back eyebrow="THE ART OF LAYERING" title="Make it your own.">
      <Field
        label="Combination name"
        value={name}
        onChangeText={setName}
        placeholder="Dark Baccarat"
      />
      <Label>Choose two fragrances</Label>
      <View style={styles.wrap}>
        {all
          .filter((p) => state.owned.some((o) => o.fragranceId === p.id))
          .map((p) => (
            <Chip
              key={p.id}
              label={p.name}
              selected={ids.includes(p.id)}
              onPress={() =>
                setIds(
                  ids.includes(p.id)
                    ? ids.filter((x) => x !== p.id)
                    : ids.length < 2
                      ? [...ids, p.id]
                      : ids,
                )
              }
            />
          ))}
      </View>
      {ids.map((id, i) => (
        <View key={id} style={{ gap: 10 }}>
          <Txt>
            {i + 1}. {all.find((p) => p.id === id)?.name}
          </Txt>
          <View style={styles.wrap}>
            {[1, 2].map((n) => (
              <Chip
                key={n}
                label={`${n} spray${n > 1 ? "s" : ""}`}
                selected={(counts[id] || 1) === n}
                onPress={() => setCounts({ ...counts, [id]: n })}
              />
            ))}
          </View>
        </View>
      ))}
      <Field label="Notes" value={notes} onChangeText={setNotes} multiline />
      <Notice text="A maximum of three sprays across separate areas. The first scent is the foundation. Three-fragrance blends and public sharing are reserved for a later release." />
      {error.length > 0 && <Notice text={error} />}
      <Button
        title="Save my combination"
        onPress={() => {
          if (!name.trim() || ids.length !== 2) {
            setError("Name your combination and choose two bottles.");
            return;
          }
          if (ids.reduce((s, id) => s + (counts[id] || 1), 0) > 3) {
            setError("Keep this pairing to three sprays or fewer.");
            return;
          }
          dispatch({
            type: "combination",
            combination: {
              id: uid(),
              name: name.trim(),
              notes,
              items: ids.map((id, i) => ({
                fragranceId: id,
                sprays: counts[id] || 1,
                zones:
                  (counts[id] || 1) === 2
                    ? ["Chest", "Forearm"]
                    : i === 0
                      ? ["Chest"]
                      : ["Opposite forearm"],
              })),
            },
          });
          router.replace("/wardrobe");
        }}
      />
    </Screen>
  );
}

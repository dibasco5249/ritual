import FragranceProfile from "../components/FragranceProfile";
import { chooseBottlePhoto } from "../services/bottlePhoto";
import React, { useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useStore } from "../state/Store";
import {
  Screen,
  Txt,
  Bottle,
  Label,
  Card,
  Button,
  Field,
  Notice,
} from "../components/ui";
export default function FragranceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch, all } = useStore();
  const p = all.find((p) => p.id === id);
  const o = state.owned.find((o) => o.fragranceId === id);
  const [notes, setNotes] = useState(o?.notes || "");
  const [size, setSize] = useState(o?.bottleSize?.toString() || "");
  const [left, setLeft] = useState(o?.remaining?.toString() || "");
  const [error, setError] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  if (!p) return <Screen back title="Bottle not found." />;
  const wears = state.wears.filter((w) =>
    w.recommendation.items.some((i) => i.fragranceId === id),
  );
  return (
    <Screen back eyebrow={p.brand} title={p.name}>
      <View style={{ alignItems: "center", padding: 20 }}>
        <Bottle
          fragranceId={p.id}
          large
          photo={o?.photo}
          color={p.color}
          label={p.name}
        />
      </View>
      <Label>
        {p.source} · {p.concentration}
      </Label>
      <Txt serif size={25}>
        {p.families.join(" · ") || "Scent profile still being explored"}
      </Txt>
      <FragranceProfile fragrance={p} />
      <Button
        secondary
        title="Look up this fragrance online"
        onPress={() =>
          router.push(
            `/catalog?query=${encodeURIComponent(`${p.brand} ${p.name} ${p.concentration === "Not specified" ? "" : p.concentration}`)}`,
          )
        }
      />
      {o && (
        <View style={{ gap: 10 }}>
          <Button
            secondary
            title={o.photo ? "Change bottle photo" : "Add bottle photo"}
            busy={photoBusy}
            icon="camera-outline"
            onPress={() => {
              setPhotoBusy(true);
              setError("");
              void chooseBottlePhoto()
                .then((photo) => {
                  if (photo) dispatch({ type: "owned", id, patch: { photo } });
                })
                .catch((e) => setError(e.message))
                .finally(() => setPhotoBusy(false));
            }}
          />
          <Txt muted size={12}>
            Your photo stays in your wardrobe. Included when you export or
            choose cloud backup.
          </Txt>
          {o.photo && (
            <Button
              secondary
              title="Remove bottle photo"
              onPress={() =>
                dispatch({ type: "owned", id, patch: { photo: undefined } })
              }
            />
          )}
        </View>
      )}
      {o ? (
        <>
          <Button
            title="Wear this fragrance"
            onPress={() =>
              router.push(`/recommendation?bottle=${encodeURIComponent(id)}`)
            }
          />
          {p.source === "User entered" && (
            <Button
              secondary
              title="Edit fragrance profile"
              onPress={() =>
                router.push(`/custom?id=${encodeURIComponent(id)}`)
              }
            />
          )}
          <Button
            secondary
            title={o.favorite ? "♥ Favorited" : "♡ Add to favorites"}
            onPress={() =>
              dispatch({ type: "owned", id, patch: { favorite: !o.favorite } })
            }
          />
          <Field
            label="Your notes / identification corrections"
            multiline
            value={notes}
            onChangeText={setNotes}
          />
          <Field
            label="Bottle size (ml, optional)"
            keyboardType="numeric"
            value={size}
            onChangeText={setSize}
          />
          <Field
            label="Remaining (%, optional)"
            keyboardType="numeric"
            value={left}
            onChangeText={setLeft}
          />
          {error.length > 0 && <Notice text={error} />}
          <Button
            title="Save bottle details"
            onPress={() => {
              if (
                (size &&
                  (!Number.isFinite(Number(size)) || Number(size) <= 0)) ||
                (left &&
                  (!Number.isFinite(Number(left)) ||
                    Number(left) < 0 ||
                    Number(left) > 100))
              ) {
                setError("Use a positive bottle size and 0–100% remaining.");
                return;
              }
              dispatch({
                type: "owned",
                id,
                patch: {
                  notes,
                  bottleSize: size ? Number(size) : undefined,
                  remaining: left ? Number(left) : undefined,
                },
              });
              router.back();
            }}
          />
          <Button
            secondary
            title="Correct bottle identification"
            onPress={() => router.push("/catalog")}
          />
          <Txt muted size={12}>
            Add the correct catalog bottle, then remove this one. Historical
            wears retain their original identity.
          </Txt>
          <Button
            secondary
            title="Remove from wardrobe"
            onPress={() => {
              dispatch({ type: "remove", id });
              router.back();
            }}
          />
        </>
      ) : (
        <Button
          title="Add to my wardrobe"
          onPress={() => dispatch({ type: "add", id })}
        />
      )}
      <Label>{wears.length} LOGGED WEARS</Label>
      {wears.slice(0, 10).map((w) => (
        <Card key={w.id}>
          <Txt>
            {new Date(w.at).toLocaleDateString()} ·{" "}
            {w.recommendation.context.occasion}
          </Txt>
          <Txt muted>
            {w.recommendation.items
              .map((i) => all.find((p) => p.id === i.fragranceId)?.name)
              .join(" × ")}
          </Txt>
          <Txt>{w.rating ? "★".repeat(w.rating.stars) : "Not rated yet"}</Txt>
        </Card>
      ))}
    </Screen>
  );
}

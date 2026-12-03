import React, { useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useStore } from "../state/Store";
import { families, Family, Season } from "../domain/types";
import { uid } from "../domain/state";
import {
  Screen,
  Field,
  Button,
  Chip,
  Label,
  Notice,
  styles,
} from "../components/ui";
export default function Custom({
  embedded = false,
  onSaved,
}: { embedded?: boolean; onSaved?: () => void } = {}) {
  const { state, dispatch } = useStore();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing =
    !embedded && id ? state.customCatalog.find((f) => f.id === id) : undefined;
  const [brand, setBrand] = useState(existing?.brand || "");
  const [name, setName] = useState(existing?.name || "");
  const [fs, setFs] = useState<Family[]>(existing?.families || []);
  const [intensity, setIntensity] = useState(existing?.intensity || 2);
  const [minimum, setMinimum] = useState(String(existing?.longevity[0] ?? 3));
  const [maximum, setMaximum] = useState(String(existing?.longevity[1] ?? 6));
  const [seasons, setSeasons] = useState<Season[]>(
    existing?.seasons || ["Spring", "Summer", "Fall", "Winter"],
  );
  const [error, setError] = useState("");
  const content = (
    <>
      <Field
        label="Brand"
        maxLength={100}
        value={brand}
        onChangeText={setBrand}
      />
      <Field
        label="Fragrance name / variant"
        value={name}
        maxLength={150}
        onChangeText={setName}
      />
      <Label>Scent families you notice · optional</Label>
      <View style={styles.wrap}>
        {families.map((f) => (
          <Chip
            key={f}
            label={f}
            selected={fs.includes(f)}
            onPress={() =>
              setFs(fs.includes(f) ? fs.filter((x) => x !== f) : [...fs, f])
            }
          />
        ))}
      </View>
      <Label>Intensity</Label>
      <View style={styles.wrap}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Chip
            key={n}
            label={`${n} ${n === 1 ? "soft" : n === 5 ? "strong" : ""}`}
            selected={intensity === n}
            onPress={() => setIntensity(n)}
          />
        ))}
      </View>
      <Label>Seasons</Label>
      <View style={styles.wrap}>
        {(["Spring", "Summer", "Fall", "Winter"] as Season[]).map((s) => (
          <Chip
            key={s}
            label={s}
            selected={seasons.includes(s)}
            onPress={() =>
              setSeasons(
                seasons.includes(s)
                  ? seasons.filter((x) => x !== s)
                  : [...seasons, s],
              )
            }
          />
        ))}
      </View>
      <Field
        label="Minimum wear hours"
        keyboardType="decimal-pad"
        value={minimum}
        onChangeText={setMinimum}
      />
      <Field
        label="Maximum wear hours"
        keyboardType="decimal-pad"
        value={maximum}
        onChangeText={setMaximum}
      />
      <Notice text="Not sure about the notes? Leave families blank. We’ll start with neutral estimates and learn from your wear ratings." />
      {error.length > 0 && <Notice text={error} />}
      <Button
        title={existing ? "Save fragrance changes" : "Save to my wardrobe"}
        onPress={() => {
          if (!brand.trim() || !name.trim()) {
            setError("Add a brand and fragrance name.");
            return;
          }
          const min = Number(minimum),
            max = Number(maximum);
          if (
            !minimum.trim() ||
            !maximum.trim() ||
            !Number.isFinite(min) ||
            !Number.isFinite(max) ||
            min < 1 ||
            max > 24 ||
            max < min ||
            !seasons.length
          ) {
            setError(
              "Choose at least one season and a wear range from 1 to 24 hours, with maximum no lower than minimum.",
            );
            return;
          }
          if (!embedded && id && !existing) {
            setError(
              "This bottle could not be found. Return to your wardrobe.",
            );
            return;
          }
          dispatch({
            type: existing ? "editCustom" : "custom",
            fragrance: {
              ...existing,
              id: existing?.id || `custom-${uid()}`,
              brand: brand.trim(),
              name: name.trim(),
              families: fs,
              accords: fs.map((f) => f.toLowerCase()),
              intensity,
              sweetness:
                fs.includes("Vanilla") || fs.includes("Gourmand") ? 4 : 2,
              freshness: fs.includes("Fresh") || fs.includes("Citrus") ? 4 : 2,
              seasons,
              occasions: existing?.occasions || ["Casual"],
              dayparts: existing?.dayparts || ["Day", "Evening"],
              concentration: existing?.concentration || "User specified",
              category: existing?.category || "Unisex",
              notes: existing?.notes || { top: [], middle: [], base: [] },
              longevity: [min, max],
              source: "User entered",
              color: existing?.color || "#9d8a6f",
              tier: existing?.tier || "Niche",
            },
          });
          if (onSaved) onSaved();
          else if (existing) router.back();
          else router.replace("/wardrobe");
        }}
      />
    </>
  );
  return embedded ? (
    <View style={{ gap: 16 }}>{content}</View>
  ) : (
    <Screen back title="Your bottle. Your notes.">
      {content}
    </Screen>
  );
}

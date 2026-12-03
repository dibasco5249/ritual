import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import { localDateKey } from "../domain/backup";
import {
  Screen,
  Txt,
  Card,
  Button,
  Chip,
  Field,
  Label,
  styles,
} from "../components/ui";
export default function Journal() {
  const { state, all, dispatch } = useStore();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(20);
  const [date, setDate] = useState("");
  const items = state.wears.filter(
    (w) =>
      (filter !== "Unrated" || !w.rating) &&
      (!date || localDateKey(w.at) === date) &&
      `${w.recommendation.context.occasion} ${w.recommendation.items.map((i) => all.find((p) => p.id === i.fragranceId)?.name).join(" ")}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <Screen eyebrow="SCENT, REMEMBERED" title="Your journal.">
      <Txt muted>Every scent tells a story. These are yours.</Txt>
      <View style={styles.wrap}>
        {["All", "Unrated"].map((x) => (
          <Chip
            key={x}
            label={x}
            selected={filter === x}
            onPress={() => setFilter(x)}
          />
        ))}
      </View>
      <Field label="Search scent or occasion" value={q} onChangeText={setQ} />
      <Field
        label="Filter by date (YYYY-MM-DD, optional)"
        placeholder="2026-10-06"
        value={date}
        onChangeText={setDate}
      />
      {items.slice(0, limit).map((w) => (
        <Card key={w.id}>
          <View style={styles.row}>
            <Label>
              {new Date(w.at).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}{" "}
              · {w.recommendation.context.occasion}
            </Label>
            <Txt>{w.rating ? "★".repeat(w.rating.stars) : "—"}</Txt>
          </View>
          <Txt serif size={25}>
            {w.recommendation.items
              .map(
                (i) =>
                  all.find((p) => p.id === i.fragranceId)?.name ||
                  i.fragranceId,
              )
              .join(" × ")}
          </Txt>
          <Txt muted size={12}>
            {Math.round((w.recommendation.context.temperature * 9) / 5 + 32)}°F
            · {w.recommendation.context.conditions} ·{" "}
            {w.recommendation.context.outfit.join(", ") || "No outfit saved"}
          </Txt>
          <Txt muted size={12}>
            {w.recommendation.items
              .map(
                (i) =>
                  `${i.sprays} spray${i.sprays > 1 ? "s" : ""}: ${i.zones.join(", ")}`,
              )
              .join(" / ")}
          </Txt>
          {w.rating?.note ? <Txt muted>{w.rating.note}</Txt> : null}
          <Button
            secondary
            title={w.rating ? "Edit rating" : "Rate this wear"}
            onPress={() => router.push(`/rate?id=${w.id}`)}
          />
          {deleting === w.id ? (
            <>
              <Txt muted>
                Remove this wear and its rating from your Scent DNA? This cannot
                be undone.
              </Txt>
              <Button
                title="Yes, delete this wear"
                onPress={() => {
                  dispatch({ type: "deleteWear", id: w.id });
                  setDeleting(null);
                }}
              />
              <Button
                secondary
                title="Keep this wear"
                onPress={() => setDeleting(null)}
              />
            </>
          ) : (
            <Button
              secondary
              title="Delete this wear"
              onPress={() => setDeleting(w.id)}
            />
          )}
        </Card>
      ))}
      {!items.length && (
        <Card>
          <Txt serif size={25}>
            A new chapter awaits.
          </Txt>
          <Txt muted>
            {state.wears.length
              ? "No wears match these filters."
              : "Get a recommendation, then tap “Wear this today.”"}
          </Txt>
          <Button title="Find my scent" onPress={() => router.push("/")} />
        </Card>
      )}
      {items.length > limit && (
        <Button
          secondary
          title="Load more wears"
          onPress={() => setLimit(limit + 20)}
        />
      )}
    </Screen>
  );
}

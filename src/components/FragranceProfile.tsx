import React from "react";
import { Linking } from "react-native";
import { Fragrance } from "../domain/types";
import { Card, Label, Txt, Button } from "./ui";
export default function FragranceProfile({
  fragrance: p,
}: {
  fragrance: Fragrance;
}) {
  return (
    <Card>
      <Label>SCENT PROFILE</Label>
      {!!p.keyNotes?.length && <Txt>Key notes: {p.keyNotes.join(", ")}</Txt>}
      {(!!p.notes.top.length ||
        !!p.notes.middle.length ||
        !!p.notes.base.length) && (
        <>
          <Txt>Top: {p.notes.top.join(", ") || "Not published"}</Txt>
          <Txt>Heart: {p.notes.middle.join(", ") || "Not published"}</Txt>
          <Txt>Base: {p.notes.base.join(", ") || "Not published"}</Txt>
        </>
      )}
      {!p.keyNotes?.length &&
        !p.notes.top.length &&
        !p.notes.middle.length &&
        !p.notes.base.length && (
          <Txt muted>
            Notes not yet recorded. Look up this fragrance online to fill in its
            profile.
          </Txt>
        )}
      <Txt muted>Suggested seasons: {p.seasons.join(", ")}</Txt>
      <Txt muted>Suggested occasions: {p.occasions.join(", ")}</Txt>
      <Txt muted>
        {p.research ? "Starting wear window" : "Estimated wear"}:{" "}
        {p.longevity.join("–")} hours
      </Txt>
      {p.research && (
        <>
          <Txt muted size={12}>
            {p.research.limitations}
          </Txt>
          <Label>SOURCES · {p.research.checkedAt.slice(0, 10)}</Label>
          {p.research.sources.map((s) => (
            <Button
              secondary
              key={s.url}
              title={`${s.title} ↗`}
              onPress={() => {
                void Linking.openURL(s.url).catch(() => {});
              }}
            />
          ))}
        </>
      )}
    </Card>
  );
}

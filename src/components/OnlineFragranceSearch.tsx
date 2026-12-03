import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Fragrance } from "../domain/types";
import { scentIdentity } from "../domain/fragranceResearch";
import {
  searchFragrancesOnline,
  fragranceSearchConfigured,
} from "../services/fragranceSearch";
import { useStore } from "../state/Store";
import { uid } from "../domain/state";
import { Card, Label, Txt, Button, Notice } from "./ui";
import FragranceProfile from "./FragranceProfile";

export default function OnlineFragranceSearch({ query }: { query: string }) {
  return <SearchRun key={query} query={query} />;
}
function SearchRun({ query }: { query: string }) {
  const { state, all, dispatch } = useStore();
  const [items, setItems] = useState<Fragrance[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [done, setDone] = useState(false),
    [selected, setSelected] = useState<string | null>(null),
    [saved, setSaved] = useState<string[]>([]);
  const request = useRef<AbortController | null>(null),
    revision = useRef(0);
  useEffect(() => {
    const revisionRef = revision,
      requestRef = request;
    return () => {
      revisionRef.current++;
      requestRef.current?.abort();
    };
  }, []);
  const lookup = async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const token = ++revision.current;
    setBusy(true);
    setError("");
    setDone(false);
    setItems([]);
    const timeout = setTimeout(() => controller.abort(), 55000);
    try {
      const results = await searchFragrancesOnline(query, controller.signal);
      if (token === revision.current) {
        setItems(results);
        setDone(true);
      }
    } catch (e) {
      if (token === revision.current)
        setError(
          controller.signal.aborted
            ? "Search took too long. Try again or add your bottle manually."
            : e instanceof Error
              ? e.message
              : "Search failed.",
        );
    } finally {
      clearTimeout(timeout);
      if (token === revision.current) setBusy(false);
    }
  };
  return (
    <View style={{ gap: 12 }}>
      <Card>
        <Label>LOOK BEYOND THE CATALOG</Label>
        <Txt>Find a niche scent or the exact version of your bottle.</Txt>
        <Txt muted size={12}>
          {fragranceSearchConfigured
            ? "Search sends only the fragrance query to our lookup service and OpenAI web search. Review the sources and version before saving."
            : "Online lookup will be available once RITUAL’s search service is connected. The included catalog and manual entry work now."}
        </Txt>
        <Button
          secondary
          title="Search online"
          icon="search-outline"
          busy={busy}
          disabled={query.trim().length < 3 || !fragranceSearchConfigured}
          onPress={() => {
            void lookup();
          }}
        />
        {query.trim().length < 3 && (
          <Txt muted size={12}>
            Enter a brand or fragrance name above.
          </Txt>
        )}
        {busy && (
          <Button
            secondary
            title="Cancel search"
            onPress={() => {
              revision.current++;
              request.current?.abort();
              setBusy(false);
            }}
          />
        )}
      </Card>
      {!!error && <Notice text={error} />}
      {done && !items.length && (
        <Notice text="No source-backed match found. Try the brand, full bottle name and concentration, or add it manually. We won’t invent its notes." />
      )}
      {items.map((p) => {
        const existing = all.find((f) => scentIdentity(f) === scentIdentity(p));
        const added =
          saved.includes(p.id) ||
          (!!existing &&
            state.owned.some((o) => o.fragranceId === existing.id));
        return (
          <Card key={p.id}>
            <Label>{p.brand} · WEB RESULT</Label>
            <Txt size={22}>{p.name}</Txt>
            <Txt muted>{p.concentration}</Txt>
            <Txt>
              {p.keyNotes?.join(" · ") || "Notes not published in the sources"}
            </Txt>
            <Button
              secondary
              title={
                selected === p.id ? "Hide profile" : "Review profile & sources"
              }
              onPress={() => setSelected(selected === p.id ? null : p.id)}
            />
            {selected === p.id && (
              <>
                <FragranceProfile fragrance={p} />
                <Button
                  title={
                    saved.includes(p.id)
                      ? "Profile saved"
                      : added
                        ? "Confirm & update saved profile"
                        : "Confirm bottle & add"
                  }
                  disabled={saved.includes(p.id)}
                  onPress={() => {
                    // Reuse the exact catalog identity to keep existing wear history and bottle details.
                    const collision = all.find(
                      (f) =>
                        f.id === p.id && scentIdentity(f) !== scentIdentity(p),
                    );
                    dispatch({
                      type: "custom",
                      fragrance: {
                        ...p,
                        id: existing?.id || (collision ? `web-${uid()}` : p.id),
                      },
                    });
                    setSaved((prev) => [...prev, p.id]);
                  }}
                />
                {saved.includes(p.id) && (
                  <Txt muted>
                    Saved on this device with its notes and sources.
                  </Txt>
                )}
              </>
            )}
          </Card>
        );
      })}
    </View>
  );
}

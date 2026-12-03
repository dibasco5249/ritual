import React, { useState, useEffect } from "react";
import { View } from "react-native";
import { supabase } from "../services/supabase";
import {
  Screen,
  Txt,
  Label,
  Chip,
  Card,
  styles,
  Notice,
} from "../components/ui";
type Row = {
  combination_key: string;
  rating_count: number;
  wear_count: number;
  average_rating: number;
  weighted_rating: number;
  category: string;
  period: string;
};
export default function Community() {
  const [category, setCategory] = useState("Unisex");
  const [period, setPeriod] = useState("month");
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (supabase)
      void supabase
        .from("community_aggregates")
        .select("*")
        .eq("category", category)
        .eq("period", period)
        .gte("rating_count", 20)
        .order("weighted_rating", { ascending: false })
        .limit(30)
        .then(({ data, error }) => {
          if (active) {
            setRows(data || []);
            setError(error ? "Charts are temporarily unavailable." : "");
          }
        });
    return () => {
      active = false;
    };
  }, [category, period]);
  return (
    <Screen back eyebrow="GOOD TASTE, SHARED" title="The scent charts.">
      <Txt muted>
        Real wears. Considered rankings. A community finding its signature.
      </Txt>
      <View style={styles.wrap}>
        {["Men", "Women", "Unisex"].map((x) => (
          <Chip
            key={x}
            label={x}
            selected={category === x}
            onPress={() => {
              setRows([]);
              setCategory(x);
            }}
          />
        ))}
      </View>
      <Txt size={12} muted>
        Marketing categories are filters, never rules about who can wear a
        scent.
      </Txt>
      <View style={styles.wrap}>
        {[
          ["today", "Today"],
          ["week", "This week"],
          ["month", "This month"],
          ["all", "All time"],
        ].map(([id, label]) => (
          <Chip
            key={id}
            label={label}
            selected={period === id}
            onPress={() => {
              setRows([]);
              setPeriod(id);
            }}
          />
        ))}
      </View>
      {rows.map((r, i) => (
        <Card key={r.combination_key}>
          <Label>#{i + 1} · WEIGHTED RATING</Label>
          <Txt serif size={23}>
            {r.combination_key}
          </Txt>
          <Txt>
            {Number(r.average_rating).toFixed(2)} ★ · {r.rating_count} ratings ·{" "}
            {r.wear_count} logged wears
          </Txt>
        </Card>
      ))}
      {!rows.length && (
        <Card>
          <Txt serif size={26}>
            Something good takes time.
          </Txt>
          <Txt muted>
            There aren’t enough eligible shared ratings yet. We’ll show rankings
            only when privacy and sample-size thresholds are met.
          </Txt>
        </Card>
      )}
      <Notice text="Rankings use a Bayesian prior rather than raw averages. Public sharing is disabled in this version; no private wear is published. Compliment metrics, when enabled, will be labeled as self-reported." />
      {error.length > 0 && <Notice text={error} />}
    </Screen>
  );
}

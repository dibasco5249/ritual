import React, { useState, useEffect } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { useStore } from "../state/Store";
import { Offer } from "../domain/types";
import { loadOffers, openOffer } from "../services/integrations";
import { Screen, Txt, Label, Card, Button, Notice } from "../components/ui";
export default function OfferScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { all } = useStore();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    void loadOffers(id)
      .then(setOffers)
      .catch((e) => setError(e.message))
      .finally(() => setLoaded(true));
  }, [id]);
  const p = all.find((p) => p.id === id);
  return (
    <Screen
      back
      eyebrow="CONSIDERED COMMERCE"
      title={p?.name || "Retailer offers"}
    >
      <Txt muted>
        Sample first when you can. A new fragrance should earn its place in your
        wardrobe.
      </Txt>
      {offers.map((o) => (
        <Card key={o.id}>
          <Label>{o.affiliate ? "AFFILIATE LINK" : "RETAILER LINK"}</Label>
          <Txt serif size={23}>
            {o.retailer}
          </Txt>
          <Txt>
            {o.price !== undefined
              ? `${o.currency} ${o.price.toFixed(2)}`
              : "Check retailer for price"}
          </Txt>
          <Txt muted size={12}>
            Last checked {new Date(o.checkedAt).toLocaleDateString()}. Price and
            availability may change.
          </Txt>
          {o.affiliate && (
            <Txt size={12}>
              We may earn a commission if you purchase through this link at no
              extra cost to you.
            </Txt>
          )}
          <Button
            title="Visit retailer"
            onPress={() => void openOffer(o).catch((e) => setError(e.message))}
          />
        </Card>
      ))}
      {loaded && !offers.length && (
        <Notice text="No approved retailer offers are connected for this fragrance yet. No purchase links or current prices have been fabricated." />
      )}
      {!loaded && <Txt>Checking offers…</Txt>}
      {error.length > 0 && <Notice text={error} />}
      <Button
        secondary
        title="View scent profile"
        onPress={() => router.push(`/fragrance?id=${id}`)}
      />
    </Screen>
  );
}

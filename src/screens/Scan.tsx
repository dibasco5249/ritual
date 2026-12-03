import React, { useState } from "react";
import { Image, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useStore } from "../state/Store";
import { pickPhoto, vision, VisionResult } from "../services/integrations";
import {
  Screen,
  Txt,
  Button,
  Card,
  Chip,
  Notice,
  styles,
} from "../components/ui";
export default function Scan() {
  const { kind: raw } = useLocalSearchParams<{ kind: string }>();
  const kind = raw === "outfit" ? "outfit" : "bottles";
  const { all, dispatch } = useStore();
  const [uri, setUri] = useState<string | null>(null);
  const [result, setResult] = useState<VisionResult | null>(null);
  const [ids, setIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const choose = async (camera: boolean) => {
    try {
      setResult(null);
      setUri(await pickPhoto(camera));
      setError("");
    } catch (e) {
      setError(String(e));
    }
  };
  return (
    <Screen
      back
      eyebrow="A LITTLE HELP FROM YOUR CAMERA"
      title={kind === "outfit" ? "Style the moment." : "Meet your shelf."}
    >
      <Txt muted>
        {kind === "outfit"
          ? "We look for styling attributes, never body or attractiveness judgments."
          : "Photograph one bottle or your shelf. Every suggested identity needs your confirmation."}
      </Txt>
      <Notice text="Photos are not saved to your profile. Analysis sends a compressed image to the configured provider only after you tap Analyze. Provider retention must be reviewed before production use." />
      {uri && (
        <Image
          accessibilityLabel="Selected photo preview"
          source={{ uri }}
          style={{ height: 230, borderRadius: 16, width: "100%" }}
          resizeMode="cover"
        />
      )}
      <Button
        secondary
        title="Take a photo"
        onPress={() => void choose(true)}
      />
      <Button
        secondary
        title="Choose a photo"
        onPress={() => void choose(false)}
      />
      {uri && (
        <>
          <Button
            title="Analyze photo"
            busy={busy}
            onPress={() => {
              setBusy(true);
              void vision
                .analyze(uri, kind)
                .then(setResult)
                .catch((e) => setError(e.message))
                .finally(() => setBusy(false));
            }}
          />
          <Button
            secondary
            title="Discard selected photo"
            onPress={() => {
              setUri(null);
              setResult(null);
            }}
          />
        </>
      )}
      {error.length > 0 && <Notice text={error} />}
      {result?.kind === "bottles" && (
        <>
          <Txt serif size={24}>
            We think we found…
          </Txt>
          {result.candidates.length ? (
            result.candidates.map((c) => (
              <Card key={c.fragranceId}>
                <Txt>
                  {all.find((p) => p.id === c.fragranceId)?.name ||
                    "Unrecognized catalog ID"}
                </Txt>
                <Txt muted>
                  {Math.round(c.confidence * 100)}% model confidence · Please
                  verify the variant.
                </Txt>
                <View style={styles.wrap}>
                  {[c.fragranceId, ...c.alternatives]
                    .filter((id) => all.some((p) => p.id === id))
                    .map((id) => (
                      <Chip
                        key={id}
                        label={all.find((p) => p.id === id)!.name}
                        selected={ids.includes(id)}
                        onPress={() =>
                          setIds(
                            ids.includes(id)
                              ? ids.filter((x) => x !== id)
                              : [...ids, id],
                          )
                        }
                      />
                    ))}
                </View>
              </Card>
            ))
          ) : (
            <Notice text="Couldn't identify this one. Use manual search." />
          )}
          <Button
            title="Add confirmed bottles"
            disabled={!ids.length}
            onPress={() => {
              ids.forEach((id) => dispatch({ type: "add", id }));
              setUri(null);
              router.replace("/wardrobe");
            }}
          />
        </>
      )}
      {result?.kind === "outfit" && (
        <Card>
          <Txt>{result.tags.join(" · ")}</Txt>
          <Button
            title="Use these outfit tags"
            onPress={() => {
              dispatch({ type: "context", patch: { outfit: result.tags } });
              setUri(null);
              router.replace("/context");
            }}
          />
        </Card>
      )}
      <Button
        secondary
        title={
          kind === "outfit"
            ? "Choose outfit tags manually"
            : "Search fragrances manually"
        }
        onPress={() =>
          router.replace(kind === "outfit" ? "/context" : "/catalog")
        }
      />
    </Screen>
  );
}

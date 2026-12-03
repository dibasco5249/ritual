import { application } from "./engine";
import { Fragrance, Recommendation, State } from "./types";

export function chosenFragrance(
  state: State,
  all: Fragrance[],
  id: string,
): Recommendation | undefined {
  const fragrance = all.find((f) => f.id === id);
  if (!fragrance || !state.owned.some((o) => o.fragranceId === id)) return;
  return {
    id: `chosen:${id}`,
    items: application([fragrance], state, state.context),
    source: "Custom",
    context: { ...state.context },
    score: 0,
    compatibility: 0,
    longevity: [...fragrance.longevity],
    projection: "Based on your application",
    reasons: [
      "A fragrance you chose from your wardrobe. Logging a wear helps your future recommendations learn your preferences.",
    ],
  };
}

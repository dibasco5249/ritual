import {
  Application,
  Context,
  DNA,
  Family,
  families,
  Fragrance,
  Recommendation,
  State,
} from "./types";
export const clamp = (n: number, min = 0, max = 100) =>
  Math.max(min, Math.min(max, n));
export const key = (ids: string[]) => [...ids].sort().join("|");
const average = (a: number[]) =>
  a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
export function dna(state: State, catalog: Fragrance[]): DNA {
  const rated = state.wears.filter((w) => w.rating);
  const values = Object.fromEntries(
    families.map((f) => {
      let sum = (state.profile.preferences.includes(f) ? 72 : 50) * 5,
        weight = 5;
      for (const w of rated) {
        if (
          w.recommendation.items.some((i) =>
            catalog.find((p) => p.id === i.fragranceId)?.families.includes(f),
          )
        ) {
          const r = w.rating!;
          sum += clamp((r.stars - 1) * 25 + (r.again === "No" ? -10 : 0));
          weight++;
        }
      }
      return [f, Math.round(sum / weight)];
    }),
  ) as Record<Family, number>;
  return {
    values,
    confidence: Math.round((100 * rated.length) / (rated.length + 12)),
    ratings: rated.length,
  };
}
export function compatibility(a: Fragrance, b: Fragrance): number {
  const overlap = a.accords.filter((x) => b.accords.includes(x)).length;
  const bridge =
    (a.families.includes("Woody") &&
      b.families.some((x) =>
        ["Amber", "Citrus", "Musk", "Floral"].includes(x),
      )) ||
    (b.families.includes("Woody") &&
      a.families.some((x) =>
        ["Amber", "Citrus", "Musk", "Floral"].includes(x),
      ));
  const clash =
    (a.families.includes("Aquatic") && b.families.includes("Oud")) ||
    (b.families.includes("Aquatic") && a.families.includes("Oud"));
  return clamp(
    58 +
      overlap * 9 +
      (bridge ? 16 : 0) -
      (a.intensity + b.intensity > 7 ? 16 : 0) -
      (a.sweetness + b.sweetness > 7 ? 12 : 0) -
      (clash ? 25 : 0),
    5,
    95,
  );
}
export function scoreFragrance(
  p: Fragrance,
  s: State,
  c: Context,
  all: Fragrance[],
): number {
  const d = dna(s, all);
  if (p.families.some((f) => s.profile.avoid.includes(f))) return -100;
  const temp = c.indoors ? 21 : c.temperature;
  const preference = p.families.length
    ? average(p.families.map((f) => d.values[f]))
    : 50;
  const weather =
    temp > 26
      ? 100 - (p.intensity - 1) * 18 + p.freshness * 3
      : temp < 16
        ? 40 + p.intensity * 10
        : 75;
  const outfit = c.outfit.some((x) =>
    ["Suit", "Dress", "Elegant", "Dark palette", "Leather"].includes(x),
  )
    ? p.intensity >= 3
      ? 90
      : 60
    : p.freshness >= 3
      ? 90
      : 70;
  const recent = s.wears
    .slice(0, 3)
    .some((w) => w.recommendation.items.some((i) => i.fragranceId === p.id));
  const personalLongevity = s.owned.find(
    (o) => o.fragranceId === p.id,
  )?.observedLongevity;
  return clamp(
    preference * 0.36 +
      (p.occasions.includes(c.occasion) ? 100 : 45) * 0.22 +
      clamp(weather) * 0.16 +
      (p.seasons.includes(c.season) ? 95 : 50) * 0.08 +
      outfit * 0.06 +
      (p.dayparts.includes(c.daypart) ? 95 : 50) * 0.04 +
      (recent ? 35 : 90) * 0.04 +
      (s.owned.find((o) => o.fragranceId === p.id)?.favorite ? 100 : 50) *
        0.04 -
      (c.humidity > 75 && !c.indoors && p.intensity >= 4 ? 6 : 0) +
      (personalLongevity && personalLongevity < 2 ? -3 : 0),
  );
}
export function application(
  products: Fragrance[],
  s: State,
  c: Context,
): Application[] {
  const quiet =
    ["Office", "Class", "Gym"].includes(c.occasion) ||
    s.profile.sensitive ||
    (!c.indoors && c.temperature > 28);
  const priorStrong =
    s.wears.filter((w) => w.rating?.projection === "Too strong").length >
    s.wears.filter((w) => w.rating?.projection === "Perfect").length;
  return products.map((p, i) => ({
    fragranceId: p.id,
    sprays: i === 0 && !quiet && !priorStrong && p.intensity < 4 ? 2 : 1,
    zones:
      i === 0 && !quiet && !priorStrong && p.intensity < 4
        ? ["Chest", "Forearm"]
        : i === 0
          ? ["Chest"]
          : ["Opposite forearm"],
  }));
}
export function recommend(
  s: State,
  all: Fragrance[],
  c: Context = s.context,
  layer = true,
): Recommendation[] {
  if (c.occasion === "Gym") return []; // Respect shared workout spaces; offer fragrance-free.
  let owned = all.filter(
    (p) =>
      s.owned.some((o) => o.fragranceId === p.id) &&
      !p.families.some((f) => s.profile.avoid.includes(f)),
  );
  if (c.residual !== "Reset" && c.residualIds.length)
    owned = owned.filter((p) => c.residualIds.includes(p.id));
  const groups = owned.map((p) => [p]);
  if (layer && !s.profile.sensitive && c.residual === "Reset")
    for (let i = 0; i < owned.length; i++)
      for (let j = i + 1; j < owned.length; j++)
        if (compatibility(owned[i], owned[j]) >= 65)
          groups.push([owned[i], owned[j]]);
  return groups
    .map((products) => {
      const k = key(products.map((p) => p.id));
      const comp =
        products.length === 2 ? compatibility(products[0], products[1]) : 100;
      const ratings = s.wears.filter(
        (w) =>
          key(w.recommendation.items.map((i) => i.fragranceId)) === k &&
          w.rating,
      );
      const direct = ratings.length
        ? average(ratings.map((w) => (w.rating!.stars - 1) * 25))
        : 50;
      const base = average(products.map((p) => scoreFragrance(p, s, c, all)));
      const score = clamp(
        base +
          (products.length === 2 ? (comp - 65) * 0.15 : 0) +
          (direct - 50) * Math.min(0.22, ratings.length * 0.04) -
          (s.skips.includes(k) ? 10 : 0),
      );
      const observed = ratings
        .map((w) => w.rating?.longevity)
        .filter((v): v is number => v !== undefined);
      const longevity: [number, number] =
        observed.length >= 3
          ? [
              Math.max(1, Math.round(average(observed)) - 1),
              Math.round(average(observed)) + 1,
            ]
          : [
              Math.max(...products.map((p) => p.longevity[0])),
              Math.max(...products.map((p) => p.longevity[1])),
            ];
      return {
        id: k,
        items: application(products, s, c),
        score: Math.round(score),
        compatibility: comp,
        context: { ...c },
        source: "Stylist" as const,
        longevity,
        projection: products.some((p) => p.intensity >= 4)
          ? "Moderate to strong"
          : "Soft to moderate",
        reasons: [
          `${c.indoors ? "Indoor conditions" : `${Math.round(c.temperature)}°C weather`} and your ${c.occasion.toLowerCase()} plans shape this selection.`,
          `${products.map((p) => p.families.slice(0, 2).join(" / ") || "A scent profile you’re still exploring").join(" meets ")}${c.outfit.length ? ` complements your ${c.outfit.slice(0, 2).join(", ").toLowerCase()} styling` : ""}.`,
          ratings.length
            ? `Informed by ${ratings.length} of your rated wears of this scent${products.length > 1 ? " pairing" : ""}.`
            : "A starting suggestion based on your preferences; rate your wear to refine it.",
          products.length > 1
            ? "Shared or complementary accords support a balanced pairing. Apply in separate zones; blending is optional."
            : "One fragrance is enough for this moment.",
        ],
      };
    })
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
export const coverageSlots = [
  {
    name: "Warm-weather daytime",
    test: (p: Fragrance) => p.freshness >= 4 && p.intensity <= 3,
  },
  {
    name: "Evening & dates",
    test: (p: Fragrance) => p.occasions.includes("Date"),
  },
  { name: "Work & class", test: (p: Fragrance) => p.intensity <= 2 },
  {
    name: "Cold weather",
    test: (p: Fragrance) => p.seasons.includes("Winter"),
  },
  {
    name: "Formal occasions",
    test: (p: Fragrance) => p.occasions.includes("Formal"),
  },
  {
    name: "Spring & easygoing",
    test: (p: Fragrance) => p.seasons.includes("Spring") && p.intensity <= 3,
  },
];
export function coverage(owned: Fragrance[]) {
  const slots = coverageSlots.map((s) => ({
    name: s.name,
    count: owned.filter(s.test).length,
  }));
  return {
    slots,
    score: Math.round(
      (slots.filter((s) => s.count > 0).length / slots.length) * 100,
    ),
  };
}
export function overlap(a: Fragrance, b: Fragrance) {
  const sim = (x: string[], y: string[]) =>
    x.filter((v) => y.includes(v)).length /
    Math.max(1, new Set([...x, ...y]).size);
  return Math.round(
    100 *
      (sim(a.families, b.families) * 0.4 +
        sim(a.accords, b.accords) * 0.3 +
        sim(a.occasions, b.occasions) * 0.2 +
        sim(a.seasons, b.seasons) * 0.1),
  );
}
export function nextFive(
  s: State,
  all: Fragrance[],
  budget = Infinity,
  tier = "Any",
) {
  const owned = all.filter((p) => s.owned.some((o) => o.fragranceId === p.id));
  const before = coverage(owned);
  const d = dna(s, all);
  return all
    .filter(
      (p) =>
        !owned.includes(p) &&
        (p.source !== "Illustrative seed" || s.demo) &&
        !p.families.some((f) => s.profile.avoid.includes(f)) &&
        (budget === Infinity ||
          (p.referencePrice !== undefined && p.referencePrice < budget)) &&
        (tier === "Any" || p.tier === tier),
    )
    .map((p) => {
      const after = coverage([...owned, p]);
      const redundancy = owned.length
        ? Math.max(...owned.map((o) => overlap(o, p)))
        : 0;
      const gaps = before.slots
        .filter((x, i) => !x.count && after.slots[i].count)
        .map((x) => x.name);
      const unlocks = owned.filter((o) => compatibility(o, p) >= 65).length;
      return {
        fragrance: p,
        before: before.score,
        after: after.score,
        redundancy,
        gaps,
        unlocks,
        score:
          (after.score - before.score) * 2 +
          average(p.families.map((f) => d.values[f])) * 0.4 -
          redundancy * 0.25 +
          unlocks,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}
export function bayesian(
  sum: number,
  count: number,
  priorMean = 3.5,
  priorWeight = 20,
) {
  return (sum + priorMean * priorWeight) / (count + priorWeight);
}
export { findScents as searchCatalog } from "./search";

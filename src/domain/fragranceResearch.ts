import { Family, Fragrance } from "./types";

export function normalizeScent(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(lv)\b/g, "louis vuitton")
    .replace(/\b(ysl)\b/g, "yves saint laurent")
    .replace(/\b(mfk)\b/g, "maison francis kurkdjian")
    .replace(/\b(pdm)\b/g, "parfums de marly")
    .replace(/\b(edp)\b/g, "eau de parfum")
    .replace(/\b(edt)\b/g, "eau de toilette")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export const scentIdentity = (
  p: Pick<Fragrance, "brand" | "name" | "concentration">,
) => normalizeScent(`${p.brand} ${p.name} ${p.concentration}`);

// These are transparent styling heuristics, never measured product performance.
export function stylingFromNotes(notes: string[], suggested: Family[] = []) {
  const text = notes.join(" ").toLowerCase();
  const rules: [Family, RegExp][] = [
    ["Citrus", /bergamot|lemon|citron|orange|grapefruit|mandarin|lime|yuzu/],
    ["Woody", /wood|cedar|vetiver|patchouli|sandal|birch|oakmoss/],
    ["Floral", /rose|jasmine|iris|freesia|peony|violet|blossom|tuberose/],
    ["Aromatic", /lavender|sage|basil|tea|mint|cypress|bay|thyme/],
    ["Amber", /amber|benzoin|myrrh|labdanum/],
    ["Musk", /musk|ambrette/],
    ["Vanilla", /vanilla|tonka/],
    ["Leather", /leather|suede/],
    ["Oud", /oud/],
    ["Tobacco", /tobacco/],
    ["Spicy", /pepper|ginger|cinnamon|cardamom/],
    ["Aquatic", /sea salt|marine|ocean|ozonic/],
    ["Gourmand", /caramel|praline|chocolate/],
  ];
  const families = [
    ...new Set([
      ...suggested,
      ...rules.filter(([, r]) => r.test(text)).map(([f]) => f),
    ]),
  ];
  const fresh = families.some((f) =>
    ["Fresh", "Citrus", "Aquatic", "Aromatic"].includes(f),
  );
  const warm = families.some((f) =>
    ["Amber", "Vanilla", "Oud", "Tobacco", "Gourmand"].includes(f),
  );
  return {
    families,
    accords: families.map((f) => f.toLowerCase()),
    seasons: (fresh && !warm
      ? ["Spring", "Summer"]
      : warm && !fresh
        ? ["Fall", "Winter"]
        : ["Spring", "Summer", "Fall", "Winter"]) as Fragrance["seasons"],
    occasions:
      warm && !fresh
        ? ["Date", "Dinner", "Formal"]
        : ["Casual", "Office", "Coffee", "Travel"],
    dayparts: (warm && !fresh
      ? ["Evening"]
      : ["Day", "Evening"]) as Fragrance["dayparts"],
    intensity: 3,
    sweetness: warm ? 3 : 2,
    freshness: fresh ? 4 : 2,
    longevity: [3, 6] as [number, number],
  };
}
export const researchLimitations =
  "Notes and identity come from the linked sources. Scent families and wearing suggestions are RITUAL estimates. Strength is unmeasured; the initial 3–6 hour wear window is a generic starting point, refined by your ratings. Missing notes are not inferred.";

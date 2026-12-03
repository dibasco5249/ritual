import { normalizeScent } from "./fragranceResearch";
import { Fragrance } from "./types";
export function findScents(all: Fragrance[], query: string) {
  const q = normalizeScent(query).slice(0, 180);
  if (!q) return all;
  const tokens = q.split(" ");
  const close = (a: string, b: string) => {
    if (a === b) return true;
    if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++)
        next[j] = Math.min(
          next[j - 1] + 1,
          row[j] + 1,
          row[j - 1] + Number(a[i - 1] !== b[j - 1]),
        );
      row = next;
    }
    return row[b.length] <= 1;
  };
  return all
    .map((p) => {
      const identity = normalizeScent(
        `${p.brand} ${p.name} ${p.concentration}`,
      );
      const words = normalizeScent(
        `${identity} ${p.families.join(" ")} ${(p.keyNotes || []).join(" ")} ${Object.values(p.notes).flat().join(" ")}`,
      ).split(" ");
      const match = tokens.every((t) =>
        words.some((w) => w.includes(t) || close(t, w)),
      );
      return { p, score: match ? (identity.includes(q) ? 2 : 1) : 0 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

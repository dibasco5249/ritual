import { z } from "zod";
import { supabase } from "./supabase";
import { Fragrance } from "../domain/types";
import { fragranceSchema } from "../domain/validation";
import {
  normalizeScent,
  scentIdentity,
  stylingFromNotes,
  researchLimitations,
} from "../domain/fragranceResearch";
const notes = z.array(z.string().min(1).max(100)).max(30);
const responseSchema = z.object({
  checkedAt: z.iso.datetime(),
  candidates: z
    .array(
      z.object({
        brand: z.string().min(1).max(100),
        name: z.string().min(1).max(150),
        concentration: z.string().min(1).max(100),
        keyNotes: notes,
        top: notes,
        middle: notes,
        base: notes,
        sources: fragranceSchema.shape.research.unwrap().shape.sources,
        uncertainty: z.string().max(600),
      }),
    )
    .max(5),
});
export const fragranceSearchConfigured = Boolean(
  supabase && process.env.EXPO_PUBLIC_FRAGRANCE_SEARCH_ENABLED === "true",
);
// Memory-only, scoped to account. Accepted records persist through the wardrobe store.
const cache = new Map<string, { at: number; items: Fragrance[] }>();
export function parseFragranceSearch(data: unknown): Fragrance[] {
  const result = responseSchema.parse(data);
  return result.candidates.map((p) => {
    const identity = scentIdentity(p);
    // Stable compact id; duplicate matching also compares full identity in the UI.
    let hash = 2166136261;
    for (const c of identity)
      hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
    return fragranceSchema.parse({
      id: `web-${(hash >>> 0).toString(16)}`,
      brand: p.brand,
      name: p.name,
      concentration: p.concentration,
      category: "Not specified",
      tier: "Not specified",
      color: "#81978a",
      source: "Web research",
      keyNotes: p.keyNotes,
      notes: { top: p.top, middle: p.middle, base: p.base },
      ...stylingFromNotes([...p.keyNotes, ...p.top, ...p.middle, ...p.base]),
      research: {
        sources: p.sources,
        checkedAt: result.checkedAt,
        limitations: [p.uncertainty, researchLimitations]
          .filter(Boolean)
          .join(" "),
      },
    });
  });
}
export async function searchFragrancesOnline(
  query: string,
  signal: AbortSignal,
): Promise<Fragrance[]> {
  const q = query.trim();
  if (q.length < 3 || q.length > 180)
    throw Error("Enter 3–180 characters, including the brand and bottle name.");
  if (!fragranceSearchConfigured || !supabase)
    throw Error(
      "Online lookup is not connected yet. Search the included catalog or add your bottle manually.",
    );
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session)
    throw Error(
      "Sign in from You to use online lookup. Your local wardrobe still works without an account.",
    );
  const key = `${session.user.id}:${normalizeScent(q)}`;
  const saved = cache.get(key);
  if (saved && Date.now() - saved.at < 24 * 3600000) return saved.items;
  const { data, error } = await supabase.functions.invoke("fragrance-search", {
    body: { query: q },
    signal,
  });
  if (error) {
    let message =
      "Could not search online. Check your connection and try again, or add this bottle manually.";
    if (error.context instanceof Response) {
      try {
        const payload = await error.context.json();
        if (typeof payload.error === "string")
          message = payload.error.slice(0, 300);
      } catch {}
    }
    throw Error(message);
  }
  const items = parseFragranceSearch(data);
  if (cache.size >= 20) cache.delete(cache.keys().next().value!);
  cache.set(key, { at: Date.now(), items });
  return items;
}

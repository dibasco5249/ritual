import { serve, body, identity, json, HttpError } from "../_shared/http.ts";
import { researchFragrances } from "../_shared/fragrance-lookup.mjs";
serve(async (req) => {
  const input = await body(req, 2000);
  if (
    typeof input.query !== "string" ||
    input.query.trim().length < 3 ||
    input.query.length > 180
  )
    throw new HttpError(
      400,
      "Enter 3–180 characters. Include the brand and bottle name.",
    );
  const { db, user } = await identity(req, "fragrance-search");
  // Additional budget bound: do not reuse the generic 60/hour service allowance.
  const { data: allowed, error } = await db.rpc("consume_rate_limit", {
    uid: user.id,
    action_name: "fragrance-research-budget",
    max_hits: 10,
  });
  if (error) throw new HttpError(503, "Search is unavailable.");
  if (!allowed)
    throw new HttpError(
      429,
      "You have reached the hourly lookup limit. Your saved fragrances are still available.",
    );
  const key = Deno.env.get("FRAGRANCE_SEARCH_API_KEY");
  if (!key || Deno.env.get("FRAGRANCE_SEARCH_ENABLED") !== "true")
    throw new HttpError(
      503,
      "Online fragrance search is not connected yet. You can still add any bottle manually.",
    );
  try {
    const candidates = await researchFragrances(input.query, {
      key,
      model: Deno.env.get("FRAGRANCE_SEARCH_MODEL") || "gpt-4.1",
    });
    return json({ candidates, checkedAt: new Date().toISOString() });
  } catch (e) {
    throw new HttpError(
      502,
      e instanceof Error ? e.message : "Search failed. Try again.",
    );
  }
});

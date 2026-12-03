/** Trusted operator tool. Never ship the service-role key to the app. */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { fragranceSchema } from "../src/domain/validation";
const path = process.argv[2];
if (!path)
  throw Error("Usage: npx tsx scripts/import-catalog.ts licensed-catalog.json");
const input = JSON.parse(readFileSync(path, "utf8"));
if (!Array.isArray(input) || input.length > 5000)
  throw Error("Expected up to 5000 licensed records.");
const products = input.map((p) => fragranceSchema.parse(p));
if (products.some((p) => p.source !== "Licensed feed"))
  throw Error(
    "Only permitted, verified Licensed feed records may be approved.",
  );
if (new Set(products.map((p) => p.id)).size !== products.length)
  throw Error("Duplicate product IDs.");
const url = process.env.SUPABASE_URL,
  key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key)
  throw Error("Set server-side SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
const db = createClient(url, key, { auth: { persistSession: false } });
for (let i = 0; i < products.length; i += 200) {
  const { error } = await db
    .from("fragrances")
    .upsert(
      products
        .slice(i, i + 200)
        .map((p) => ({
          id: p.id,
          brand: p.brand,
          name: p.name,
          metadata: p,
          source: p.source,
          approved: true,
        })),
    );
  if (error) throw error;
}
console.log(`Imported ${products.length} approved records.`);

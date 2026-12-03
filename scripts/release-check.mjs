import { readFileSync } from "node:fs";
await import("./ios-ready.mjs");
const gates = JSON.parse(readFileSync("docs/release-gates.json", "utf8"));
const missing = Object.entries(gates)
  .filter(([, v]) => v !== true)
  .map(([k]) => k);
for (const key of [
  "EXPO_PUBLIC_SUPABASE_URL",
  "EXPO_PUBLIC_SUPABASE_ANON_KEY",
])
  if (!process.env[key] || process.env[key].includes("yourcompany"))
    missing.push(key);
if (missing.length) {
  console.error(
    "Release blocked. Complete and independently verify:\n" +
      missing.map((x) => ` - ${x}`).join("\n"),
  );
  process.exit(1);
}
console.log(
  "Recorded release gates passed; this does not replace Apple review or device QA.",
);

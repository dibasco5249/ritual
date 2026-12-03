import { catalog } from "../src/data/catalog";
import { writeFileSync } from "node:fs";
const quote = (s: string) => `'${s.replaceAll("'", "''")}'`;
const rows = catalog.map(
  (p) =>
    `(${quote(p.id)},${quote(p.brand)},${quote(p.name)},${quote(JSON.stringify(p))}::jsonb,${quote(p.source)},false)`,
);
writeFileSync(
  "supabase/seed.sql",
  `-- Illustrative catalog. Not approved for public factual claims.\ninsert into public.fragrances(id,brand,name,metadata,source,approved) values\n${rows.join(",\n")}\non conflict(id) do update set metadata=excluded.metadata;\n`,
);

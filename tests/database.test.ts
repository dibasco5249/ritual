import { beforeAll, afterAll, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { demoState } from "../src/domain/state";
import { catalog } from "../src/data/catalog";
let db: PGlite;
const a = "11111111-1111-4111-8111-111111111111",
  b = "22222222-2222-4222-8222-222222222222";
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated;grant execute on function auth.uid() to authenticated;insert into auth.users values('${a}'),('${b}');`,
  );
  for (const file of ["001_core.sql", "002_transactions.sql"]) {
    let sql = readFileSync(`supabase/migrations/${file}`, "utf8");
    sql = sql
      .replace("create extension if not exists pg_trgm;", "")
      .replace(/create index fragrances_search[^;]+;/, "");
    await db.exec(sql);
  }
}, 30000);
afterAll(async () => {
  await db.close();
});
it("commits a normalized backup and rejects another account’s access", async () => {
  const state = demoState(catalog);
  state.demo = false;
  await db.exec(`set role authenticated;set request.jwt.claim.sub='${a}';`);
  await db.query("select public.save_state($1::jsonb,0)", [
    JSON.stringify(state),
  ]);
  expect((await db.query("select * from public.wear_logs")).rows).toHaveLength(
    8,
  );
  expect((await db.query("select * from public.ratings")).rows).toHaveLength(8);
  await db.exec(`set request.jwt.claim.sub='${b}'`);
  expect((await db.query("select * from public.app_states")).rows).toHaveLength(
    0,
  );
  expect((await db.query("select * from public.ratings")).rows).toHaveLength(0);
  await db.exec("reset role");
});
it("rejects stale backup revisions without losing existing data", async () => {
  const state = demoState(catalog);
  state.demo = false;
  await db.exec(`set role authenticated;set request.jwt.claim.sub='${a}';`);
  await expect(
    db.query("select public.save_state($1::jsonb,0)", [JSON.stringify(state)]),
  ).rejects.toThrow(/conflict/);
  expect(
    (await db.query("select revision from public.app_states")).rows[0],
  ).toEqual({ revision: 1 });
  await db.exec("reset role");
});
it("denies client writes to catalogs and community aggregates", async () => {
  await db.exec(`set role authenticated;set request.jwt.claim.sub='${b}';`);
  await expect(
    db.query(
      "insert into public.fragrances(id,brand,name,metadata,source) values('bad','bad','bad','{}','bad')",
    ),
  ).rejects.toThrow(/permission/);
  await expect(
    db.query("delete from public.community_aggregates"),
  ).rejects.toThrow(/permission/);
  await expect(
    db.query("select public.get_apple_token($1)", [a]),
  ).rejects.toThrow(/permission/);
  await db.exec("reset role");
});
it("cascades account deletion through backups, wear history and ratings", async () => {
  await db.query("delete from auth.users where id=$1", [a]);
  expect((await db.query("select * from public.app_states")).rows).toHaveLength(
    0,
  );
  expect((await db.query("select * from public.ratings")).rows).toHaveLength(0);
  expect(
    (await db.query("select * from public.wear_log_fragrances")).rows,
  ).toHaveLength(0);
});

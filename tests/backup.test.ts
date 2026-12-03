import { describe, expect, it } from "vitest";
import { parseBackup, localDateKey } from "../src/domain/backup";
import { initialState, reducer, demoState } from "../src/domain/state";
import { catalog } from "../src/data/catalog";
import { dna } from "../src/domain/engine";

describe("Portable backups", () => {
  it("round-trips a complete wardrobe and wear history", () => {
    const state = demoState(catalog);
    expect(parseBackup(JSON.stringify(state))).toEqual(state);
    expect(parseBackup(JSON.stringify({ state, revision: 7 }))).toEqual(state);
  });
  it("does not transfer device reminder permissions", () => {
    const state = initialState();
    state.profile.notifications.daily = true;
    expect(parseBackup(JSON.stringify(state)).profile.notifications.daily).toBe(
      false,
    );
  });
  it("rejects corrupt, unrelated and unsupported backups", () => {
    for (const value of [
      "broken",
      "{}",
      JSON.stringify({ ...initialState(), version: 9 }),
    ])
      expect(() => parseBackup(value)).toThrow();
  });
  it("rejects duplicate records instead of corrupting history", () => {
    const state = demoState(catalog);
    state.wears.push(state.wears[0]);
    expect(() => parseBackup(JSON.stringify(state))).toThrow("duplicate");
  });
  it("removes one accidental wear and its learned rating", () => {
    const state = demoState(catalog);
    const next = reducer(state, { type: "deleteWear", id: state.wears[0].id });
    expect(dna(next, catalog).ratings).toBe(dna(state, catalog).ratings - 1);
    expect(next.owned).toEqual(state.owned);
    expect(next.wears).toEqual(state.wears.slice(1));
  });
  it("filters by the date displayed on the device, including late nights", () => {
    const date = new Date(2026, 9, 7, 23, 59);
    expect(localDateKey(date.toISOString())).toBe("2026-10-07");
  });
});

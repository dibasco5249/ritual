import { describe, it, expect } from "vitest";
import { catalog } from "../src/data/catalog";
import { initialState, reducer, demoState } from "../src/domain/state";
import {
  recommend,
  dna,
  coverage,
  nextFive,
  compatibility,
  bayesian,
  searchCatalog,
} from "../src/domain/engine";
import { stateSchema } from "../src/domain/validation";
const setup = () => {
  let s = initialState();
  for (const p of catalog.slice(0, 7))
    s = reducer(s, { type: "add", id: p.id });
  return s;
};
describe("Wear → rate → learn", () => {
  it("starts empty, with no invented history", () => {
    const s = initialState();
    expect(s.wears).toHaveLength(0);
    expect(recommend(s, catalog)).toEqual([]);
    expect(dna(s, catalog).confidence).toBe(0);
  });
  it("completes onboarding, wardrobe, recommendation, wear and rating loop", () => {
    let s = setup();
    s = reducer(s, { type: "onboard" });
    s = reducer(s, {
      type: "context",
      patch: {
        temperature: 14,
        occasion: "Date",
        daypart: "Evening",
        outfit: ["Dark palette"],
      },
    });
    const r = recommend(s, catalog)[0];
    s = reducer(s, { type: "wear", recommendation: r });
    const before = dna(s, catalog);
    s = reducer(s, {
      type: "rate",
      id: s.wears[0].id,
      rating: { stars: 5, note: "Beautiful.", again: "Definitely" },
    });
    const after = dna(s, catalog);
    expect(after.confidence).toBeGreaterThan(before.confidence);
    const f = catalog.find((p) => p.id === r.items[0].fragranceId)!.families[0];
    expect(after.values[f]).toBeGreaterThan(before.values[f]);
    expect(s.wears[0].recommendation.context.temperature).toBe(14);
    expect(stateSchema.safeParse(s).success).toBe(true);
  });
  it("does not overfit a single rating", () => {
    let s = setup();
    const before = dna(s, catalog);
    s = reducer(s, { type: "wear", recommendation: recommend(s, catalog)[0] });
    s = reducer(s, {
      type: "rate",
      id: s.wears[0].id,
      rating: { stars: 1, note: "" },
    });
    const after = dna(s, catalog);
    expect(
      Math.max(
        ...Object.keys(before.values).map((f) =>
          Math.abs(
            before.values[f as keyof typeof before.values] -
              after.values[f as keyof typeof after.values],
          ),
        ),
      ),
    ).toBeLessThan(15);
  });
  it("edits one rating without inflating sample size", () => {
    let s = setup();
    s = reducer(s, { type: "wear", recommendation: recommend(s, catalog)[0] });
    for (const stars of [5, 1, 4])
      s = reducer(s, {
        type: "rate",
        id: s.wears[0].id,
        rating: { stars, note: "" },
      });
    expect(dna(s, catalog).ratings).toBe(1);
  });
  it("rejects invalid star values", () =>
    expect(() =>
      reducer(setup(), {
        type: "rate",
        id: "x",
        rating: { stars: 6, note: "" },
      }),
    ).toThrow());
  it("clearing history resets learned DNA", () => {
    const s = reducer(demoState(catalog), { type: "clearHistory" });
    expect(s.wears).toHaveLength(0);
    expect(dna(s, catalog).confidence).toBe(0);
  });
  it("prevents duplicate bottles", () => {
    const s = setup();
    expect(reducer(s, { type: "add", id: "santal" }).owned).toHaveLength(
      s.owned.length,
    );
  });
  it("preserves historical identity when a bottle is removed", () => {
    let s = setup();
    const r = recommend(s, catalog)[0];
    s = reducer(s, { type: "wear", recommendation: r });
    s = reducer(s, { type: "remove", id: r.items[0].fragranceId });
    expect(s.wears[0].recommendation).toEqual(r);
  });
});
describe("Recommendation boundaries", () => {
  it("only recommends owned, non-excluded fragrances", () => {
    const s = setup();
    s.profile.avoid = ["Amber"];
    for (const r of recommend(s, catalog))
      for (const i of r.items) {
        expect(s.owned.some((o) => o.fragranceId === i.fragranceId)).toBe(true);
        expect(
          catalog.find((p) => p.id === i.fragranceId)!.families,
        ).not.toContain("Amber");
      }
  });
  it("uses weather, occasion and outfit", () => {
    const s = setup();
    const cool = recommend(s, catalog, {
      ...s.context,
      temperature: 8,
      occasion: "Date",
      daypart: "Evening",
      outfit: ["Suit"],
    });
    const hot = recommend(s, catalog, {
      ...s.context,
      temperature: 35,
      occasion: "Office",
      outfit: ["Athletic"],
    });
    expect(cool[0].id).not.toBe(hot[0].id);
    expect(cool.map((r) => r.score)).not.toEqual(hot.map((r) => r.score));
  });
  it("uses light application and safe separate zones", () => {
    for (const r of recommend(setup(), catalog)) {
      expect(r.items.reduce((n, i) => n + i.sprays, 0)).toBeLessThanOrEqual(3);
      for (const i of r.items) {
        expect(i.zones).toHaveLength(i.sprays);
        expect(i.zones.join(" ")).not.toMatch(/face|eyes|clothing/i);
      }
    }
  });
  it("limits sensitive users to single fragrances and one spray", () => {
    const s = setup();
    s.profile.sensitive = true;
    for (const r of recommend(s, catalog)) {
      expect(r.items).toHaveLength(1);
      expect(r.items[0].sprays).toBe(1);
    }
  });
  it("suggests fragrance-free in shared gym spaces", () =>
    expect(
      recommend(setup(), catalog, { ...setup().context, occasion: "Gym" }),
    ).toHaveLength(0));
  it("respects lingering fragrance", () => {
    const s = setup();
    const r = recommend(s, catalog, {
      ...s.context,
      residual: "Avoid mixing",
      residualIds: ["santal"],
    });
    expect(r).toHaveLength(1);
    expect(r[0].items[0].fragranceId).toBe("santal");
  });
  it("compatibility is symmetric and rejects some clashes", () => {
    for (const a of catalog)
      for (const b of catalog)
        expect(compatibility(a, b)).toBe(compatibility(b, a));
    expect(
      compatibility(
        catalog.find((p) => p.id === "salt-air")!,
        catalog.find((p) => p.id === "velvet-oud")!,
      ),
    ).toBeLessThan(65);
  });
  it("score is bounded and deterministic", () => {
    const s = setup();
    expect(recommend(s, catalog)).toEqual(recommend(s, catalog));
    expect(
      recommend(s, catalog).every((r) => r.score >= 0 && r.score <= 100),
    ).toBe(true);
  });
});
describe("Curated commerce and community", () => {
  it("coverage responds to actual gaps", () => {
    const cold = catalog.filter((p) => ["br540", "the-noir"].includes(p.id));
    expect(
      coverage([...cold, catalog.find((p) => p.id === "citrus-linen")!]).score,
    ).toBeGreaterThan(coverage(cold).score);
  });
  it("does not invent unknown prices under a budget", () =>
    expect(nextFive(setup(), catalog, 50)).toEqual([]));
  it("next five excludes owned fragrances and has reproducible coverage", () => {
    const s = setup();
    const picks = nextFive(s, catalog);
    expect(picks.length).toBeLessThanOrEqual(5);
    for (const p of picks) {
      expect(s.owned.some((o) => o.fragranceId === p.fragrance.id)).toBe(false);
      expect(p.after).toBeGreaterThanOrEqual(p.before);
    }
  });
  it("commercial metadata cannot change organic rankings", () => {
    const s = setup();
    const enriched = catalog.map((p) => ({
      ...p,
      affiliateCommission: 999,
      sponsored: true,
    }));
    expect(recommend(s, enriched)).toEqual(recommend(s, catalog));
  });
  it("shrinks sparse community ratings toward a prior", () => {
    expect(bayesian(5, 1)).toBeLessThan(bayesian(450, 100));
  });
  it("search ignores accents and tolerates a typo", () => {
    expect(searchCatalog(catalog, "the noir")[0].id).toBe("the-noir");
    expect(searchCatalog(catalog, "santl").some((p) => p.id === "santal")).toBe(
      true,
    );
  });
  it("labels all sample data and does not assign prices", () => {
    expect(
      catalog.every(
        (p) =>
          (p.source === "Illustrative seed" ||
            (p.source === "Brand reference" && !!p.research?.sources.length)) &&
          p.referencePrice === undefined,
      ),
    ).toBe(true);
    expect(demoState(catalog).demo).toBe(true);
  });
});

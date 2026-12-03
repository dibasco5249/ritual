import { describe, it, expect } from "vitest";
import { initialState, reducer } from "../src/domain/state";
import { stateSchema } from "../src/domain/validation";
import { catalog } from "../src/data/catalog";
import { chosenFragrance } from "../src/domain/wear";
import { activeWear, reminderPlan } from "../src/domain/routine";

describe("Everyday wardrobe", () => {
  it("logs a personally chosen owned bottle without a fabricated match score", () => {
    const state = reducer(initialState(), { type: "add", id: catalog[0].id });
    const chosen = chosenFragrance(state, catalog, catalog[0].id)!;
    expect(chosen.source).toBe("Custom");
    expect(chosen.items).toHaveLength(1);
    expect(chosen.items[0].fragranceId).toBe(catalog[0].id);
    expect(chosenFragrance(state, catalog, "missing")).toBeUndefined();
    expect(
      chosenFragrance(initialState(), catalog, catalog[0].id),
    ).toBeUndefined();
  });
  it("edits custom identity without duplicating bottles or losing ownership details", () => {
    const fragrance = {
      ...catalog[0],
      id: "custom-one",
      source: "User entered" as const,
    };
    let state = reducer(initialState(), { type: "custom", fragrance });
    state = reducer(state, {
      type: "owned",
      id: fragrance.id,
      patch: { favorite: true, notes: "My bottle", remaining: 45 },
    });
    const before = state.owned;
    state = reducer(state, {
      type: "editCustom",
      fragrance: { ...fragrance, name: "Correct name", longevity: [5, 8] },
    });
    expect(state.customCatalog).toHaveLength(1);
    expect(state.customCatalog[0].name).toBe("Correct name");
    expect(state.owned).toEqual(before);
    expect(stateSchema.parse(state).customCatalog[0].longevity).toEqual([5, 8]);
  });
  it("washing off clears residual scent and scent-check reminders but preserves ratings and history", () => {
    let state = reducer(initialState(), { type: "add", id: catalog[0].id });
    state.onboarded = true;
    state.profile.notifications.reapply = true;
    state = reducer(state, {
      type: "wear",
      recommendation: chosenFragrance(state, catalog, catalog[0].id)!,
    });
    state.context.residual = "Still wearing";
    state.context.residualIds = [catalog[0].id];
    expect(activeWear(state)).toBeDefined();
    const next = reducer(state, { type: "endWears" });
    expect(next.wears).toHaveLength(1);
    expect(activeWear(next)).toBeUndefined();
    expect(next.context.residualIds).toEqual([]);
    expect(
      reminderPlan(next, catalog).some((r) => r.category === "reapply"),
    ).toBe(false);
    expect(stateSchema.parse(next).wears[0].endedAt).toBeDefined();
  });
});

it("preserves compressed photos and rejects remote or invalid image data in backups", () => {
  const state = reducer(initialState(), { type: "add", id: catalog[0].id });
  state.owned[0].photo = "data:image/jpeg;base64,YWJj";
  expect(stateSchema.parse(state).owned[0].photo).toBe(state.owned[0].photo);
  state.owned[0].photo = "https://untrusted.example/photo.jpg";
  expect(stateSchema.safeParse(state).success).toBe(false);
});

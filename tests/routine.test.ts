import { describe, it, expect } from "vitest";
import { initialState, reducer } from "../src/domain/state";
import { stateSchema } from "../src/domain/validation";
import {
  activeWear,
  eveningContext,
  reapplyAt,
  reminderPlan,
  reminderRoute,
} from "../src/domain/routine";
import { recommend } from "../src/domain/engine";
import { catalog } from "../src/data/catalog";
const now = new Date(2026, 9, 7, 10).getTime();
function setup() {
  let state = reducer(initialState(), { type: "add", id: "santal" });
  state.onboarded = true;
  state.profile.notifications = {
    daily: true,
    evening: true,
    rating: true,
    reapply: true,
  };
  state = reducer(state, {
    type: "wear",
    recommendation: recommend(state, catalog)[0],
  });
  state.wears[0].at = new Date(now).toISOString();
  state.wears[0].recommendation.longevity = [4, 6];
  return state;
}
describe("Daily ritual", () => {
  it("migrates old saved profiles without deleting the wardrobe", () => {
    const old = JSON.parse(JSON.stringify(setup()));
    delete old.routine;
    delete old.profile.notifications.evening;
    const state = stateSchema.parse(old);
    expect(state.owned).toEqual(old.owned);
    expect(state.routine.morningHour).toBe(8);
    expect(state.profile.notifications.evening).toBe(false);
  });
  it("plans the four independently enabled moments", () => {
    const plan = reminderPlan(setup(), catalog, now);
    expect(plan.map((p) => p.category)).toEqual([
      "daily",
      "evening",
      "rating",
      "reapply",
    ]);
    expect(plan.find((p) => p.category === "reapply")?.at).toBe(
      now + 4 * 3600000,
    );
    expect(plan.find((p) => p.category === "rating")?.body).toContain(
      "Santal 33",
    );
  });
  it("does not schedule wear reminders for an empty wardrobe or demo", () => {
    const state = setup();
    state.wears = [];
    expect(reminderPlan(state, catalog, now)).toHaveLength(2);
    state.demo = true;
    expect(reminderPlan(state, catalog, now)).toEqual([]);
  });
  it("honors disabled reminders and chosen times", () => {
    const state = setup();
    state.routine.morningHour = 9;
    state.routine.eveningHour = 19;
    state.profile.notifications.rating = false;
    const plan = reminderPlan(state, catalog, now);
    expect(plan.find((x) => x.category === "daily")?.hour).toBe(9);
    expect(plan.find((x) => x.category === "evening")?.hour).toBe(19);
    expect(plan.some((x) => x.category === "rating")).toBe(false);
  });
  it("removes pending wear reminders after rating or deletion", () => {
    const state = setup();
    for (const next of [
      reducer(state, {
        type: "rate",
        id: state.wears[0].id,
        rating: { stars: 5, note: "" },
      }),
      reducer(state, { type: "deleteWear", id: state.wears[0].id }),
    ])
      expect(reminderPlan(next, catalog, now)).toHaveLength(2);
  });
  it("postpones a late rating and skips overnight reapplication", () => {
    const state = setup();
    state.wears[0].at = new Date(2026, 9, 7, 20).toISOString();
    const plan = reminderPlan(
      state,
      catalog,
      new Date(2026, 9, 7, 20).getTime(),
    );
    expect(plan.some((x) => x.category === "reapply")).toBe(false);
    expect(
      new Date(plan.find((x) => x.category === "rating")!.at!).getHours(),
    ).toBe(8);
  });
  it("does not recreate expired one-shot reminders", () =>
    expect(reminderPlan(setup(), catalog, now + 24 * 3600000)).toHaveLength(2));
  it("checks a hot outdoor wear earlier without prompting excessive sprays", () => {
    const wear = setup().wears[0];
    wear.recommendation.context.temperature = 32;
    expect(reapplyAt(wear)).toBeLessThan(now + 4 * 3600000);
    wear.recommendation.context.indoors = true;
    expect(reapplyAt(wear)).toBe(now + 4 * 3600000);
  });
  it("recognizes a still-active earlier fragrance", () => {
    expect(activeWear(setup(), now + 3600000)).toBeTruthy();
    expect(activeWear(setup(), now + 8 * 3600000)).toBeUndefined();
  });
  it("uses fresh evening forecasts and falls back from stale ones", () => {
    const state = setup();
    state.routine.weatherUpdatedAt = new Date(now).toISOString();
    state.routine.eveningForecast = {
      at: new Date(now + 8 * 3600000).toISOString(),
      temperature: 10,
      humidity: 60,
      conditions: "Cloudy",
    };
    expect(eveningContext(state, now).temperature).toBe(10);
    expect(eveningContext(state, now + 24 * 3600000).temperature).toBe(
      state.context.temperature,
    );
  });
  it("opens the correct rating and safely handles deleted wears", () => {
    const state = setup(),
      wearId = state.wears[0].id;
    expect(reminderRoute({ category: "rating", wearId }, state)).toBe(
      `/rate?id=${wearId}`,
    );
    expect(
      reminderRoute({ category: "rating", wearId: "missing" }, state),
    ).toBe("/journal");
    expect(reminderRoute({ category: "evening" }, state)).toBe("/evening");
    expect(reminderRoute({ url: "https://example.com" }, state)).toBe("/");
  });
});

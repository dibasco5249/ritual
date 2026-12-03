import { Context, Fragrance, State, Wear } from "./types";

export function hasEveningForecast(state: State, now = Date.now()) {
  const forecast = state.routine.eveningForecast;
  return Boolean(
    forecast &&
    Math.abs(new Date(forecast.at).getTime() - now) < 18 * 3600000 &&
    now - new Date(state.routine.weatherUpdatedAt || 0).getTime() < 6 * 3600000,
  );
}
export function eveningContext(state: State, now = Date.now()): Context {
  const forecast = state.routine.eveningForecast;
  const valid = hasEveningForecast(state, now) && forecast;
  return {
    ...state.context,
    ...(valid
      ? {
          temperature: forecast.temperature,
          humidity: forecast.humidity,
          conditions: forecast.conditions,
        }
      : {}),
    daypart: "Evening",
  };
}
export function reapplyAt(wear: Wear): number {
  const c = wear.recommendation.context;
  const factor = !c.indoors && c.temperature >= 28 ? 0.85 : 1;
  const hours = Math.max(
    2,
    Math.min(12, wear.recommendation.longevity[0] * factor),
  );
  return new Date(wear.at).getTime() + hours * 3600000;
}
export function activeWear(state: State, now = Date.now()) {
  return state.wears.find((w) => {
    const started = new Date(w.at).getTime();
    return (
      !w.endedAt &&
      started <= now &&
      now < started + w.recommendation.longevity[1] * 3600000
    );
  });
}
export type Reminder = {
  id: string;
  category: "daily" | "evening" | "rating" | "reapply";
  title: string;
  body: string;
  wearId?: string;
  hour?: number;
  at?: number;
};
export function reminderPlan(
  state: State,
  all: Fragrance[],
  now = Date.now(),
): Reminder[] {
  if (!state.onboarded || state.demo) return [];
  const p = state.profile.notifications,
    result: Reminder[] = [];
  if (p.daily)
    result.push({
      id: "ritual:daily",
      category: "daily",
      hour: state.routine.morningHour,
      title: "Your morning RITUAL",
      body: "What should you smell like today? Open for a suggestion from your wardrobe and latest context.",
    });
  if (p.evening)
    result.push({
      id: "ritual:evening",
      category: "evening",
      hour: state.routine.eveningHour,
      title: "What’s the move tonight?",
      body: "Dinner, a date, or staying in? Find your evening scent and check what you’re still wearing.",
    });
  const wear = state.wears.find((w) => !w.rating);
  if (!wear) return result;
  const name = wear.recommendation.items
    .map(
      (i) => all.find((f) => f.id === i.fragranceId)?.name || "your fragrance",
    )
    .join(" × ");
  if (p.rating) {
    const date = new Date(new Date(wear.at).getTime() + 6 * 3600000);
    if (date.getHours() >= 22) {
      date.setDate(date.getDate() + 1);
      date.setHours(8, 0, 0, 0);
    } else if (date.getHours() < 7) date.setHours(8, 0, 0, 0);
    if (date.getTime() > now)
      result.push({
        id: `ritual:rating:${wear.id}`,
        category: "rating",
        title: "How did your scent wear?",
        body: `Rate ${name}. Your feedback shapes your next suggestion.`,
        wearId: wear.id,
        at: date.getTime(),
      });
  }
  if (p.reapply && !wear.endedAt && wear === state.wears[0]) {
    const at = reapplyAt(wear),
      hour = new Date(at).getHours();
    if (at > now && hour >= 7 && hour < 22)
      result.push({
        id: `ritual:reapply:${wear.id}`,
        category: "reapply",
        title: "Time for a scent check",
        body: `Still noticing ${name}? Check before adding more. This is an estimate, not a need to reapply.`,
        wearId: wear.id,
        at,
      });
  }
  return result;
}
export function reminderRoute(
  data: Record<string, unknown>,
  state: State,
): "/" | "/evening" | "/journal" | `/rate?id=${string}` {
  if (data.category === "evening") return "/evening";
  if (data.category === "rating" && typeof data.wearId === "string") {
    const wear = state.wears.find((w) => w.id === data.wearId);
    if (wear && !wear.rating) return `/rate?id=${encodeURIComponent(wear.id)}`;
    return "/journal";
  }
  return data.category === "reapply" ? "/journal" : "/";
}

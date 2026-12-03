import { State, Context, Rating, Recommendation, Fragrance } from "./types";
import { recommend } from "./engine";
export function currentContext(date = new Date()): Context {
  const month = date.getMonth();
  return {
    city: "Manual context",
    temperature: 20,
    humidity: 50,
    conditions: "Manual",
    season:
      month >= 2 && month <= 4
        ? "Spring"
        : month >= 5 && month <= 7
          ? "Summer"
          : month >= 8 && month <= 10
            ? "Fall"
            : "Winter",
    daypart: date.getHours() >= 17 ? "Evening" : "Day",
    occasion: "Casual",
    outfit: [],
    indoors: false,
    weatherSource: "Manual",
    residual: "Reset",
    residualIds: [],
  };
}
export const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
export function initialState(): State {
  return {
    version: 1,
    onboarded: false,
    demo: false,
    profile: {
      name: "",
      preferences: [],
      avoid: [],
      sensitive: false,
      noClothing: true,
      private: true,
      notifications: {
        rating: false,
        daily: false,
        reapply: false,
        evening: false,
      },
    },
    owned: [],
    customCatalog: [],
    wears: [],
    combinations: [],
    skips: [],
    context: currentContext(),
    routine: { weatherMode: "manual", morningHour: 8, eveningHour: 18 },
  };
}
export type Action =
  | { type: "replace"; state: State }
  | { type: "profile"; patch: Partial<State["profile"]> }
  | { type: "context"; patch: Partial<Context> }
  | { type: "routine"; patch: Partial<State["routine"]> }
  | { type: "onboard" }
  | { type: "add"; id: string }
  | { type: "remove"; id: string }
  | { type: "owned"; id: string; patch: Partial<State["owned"][number]> }
  | { type: "wear"; recommendation: Recommendation }
  | { type: "rate"; id: string; rating: Rating }
  | { type: "skip"; id: string }
  | { type: "clearHistory" }
  | { type: "deleteWear"; id: string }
  | { type: "endWears" }
  | { type: "editCustom"; fragrance: Fragrance }
  | { type: "custom"; fragrance: Fragrance }
  | { type: "combination"; combination: State["combinations"][number] };
export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "replace":
      return a.state;
    case "profile":
      return { ...s, profile: { ...s.profile, ...a.patch } };
    case "context":
      return { ...s, context: { ...s.context, ...a.patch } };
    case "routine":
      return { ...s, routine: { ...s.routine, ...a.patch } };
    case "onboard":
      return { ...s, onboarded: true };
    case "add":
      return s.owned.some((o) => o.fragranceId === a.id)
        ? s
        : {
            ...s,
            owned: [
              ...s.owned,
              {
                fragranceId: a.id,
                addedAt: new Date().toISOString(),
                favorite: false,
                notes: "",
              },
            ],
          };
    case "remove":
      return { ...s, owned: s.owned.filter((o) => o.fragranceId !== a.id) };
    case "owned":
      return {
        ...s,
        owned: s.owned.map((o) =>
          o.fragranceId === a.id
            ? { ...o, ...a.patch, fragranceId: o.fragranceId }
            : o,
        ),
      };
    case "wear":
      return {
        ...s,
        wears: [
          {
            id: uid(),
            at: new Date().toISOString(),
            recommendation: a.recommendation,
          },
          ...s.wears,
        ],
      };
    case "rate":
      if (
        !Number.isInteger(a.rating.stars) ||
        a.rating.stars < 1 ||
        a.rating.stars > 5
      )
        throw Error("Choose 1–5 stars.");
      return {
        ...s,
        wears: s.wears.map((w) =>
          w.id === a.id ? { ...w, rating: a.rating } : w,
        ),
      };
    case "skip":
      return { ...s, skips: [...new Set([...s.skips, a.id])] };
    case "clearHistory":
      return { ...s, wears: [], skips: [] };
    case "deleteWear":
      return { ...s, wears: s.wears.filter((w) => w.id !== a.id) };
    case "endWears": {
      const endedAt = new Date().toISOString();
      return {
        ...s,
        wears: s.wears.map((w) => {
          const start = new Date(w.at).getTime(),
            end = new Date(endedAt).getTime();
          return w.endedAt ||
            start > end ||
            start + w.recommendation.longevity[1] * 3600000 <= end
            ? w
            : { ...w, endedAt };
        }),
        context: { ...s.context, residual: "Reset", residualIds: [] },
      };
    }
    case "editCustom":
      return {
        ...s,
        customCatalog: s.customCatalog.map((f) =>
          f.id === a.fragrance.id
            ? { ...a.fragrance, source: "User entered" }
            : f,
        ),
      };
    case "custom":
      return {
        ...s,
        customCatalog: [
          ...s.customCatalog.filter((f) => f.id !== a.fragrance.id),
          a.fragrance,
        ],
        owned: [
          ...s.owned,
          ...(s.owned.some((o) => o.fragranceId === a.fragrance.id)
            ? []
            : [
                {
                  fragranceId: a.fragrance.id,
                  addedAt: new Date().toISOString(),
                  favorite: false,
                  notes: "",
                },
              ]),
        ],
      };
    case "combination":
      return { ...s, combinations: [a.combination, ...s.combinations] };
  }
}
export function demoState(all: Fragrance[]): State {
  let s = initialState();
  s.demo = true;
  s.onboarded = true;
  s.profile.name = "Clement";
  s.profile.preferences = ["Woody", "Amber", "Tobacco"];
  s.context = {
    ...currentContext(),
    city: "Example: San Francisco",
    temperature: 14,
    conditions: "Cloudy",
    season: "Fall",
    daypart: "Evening",
    occasion: "Date",
    outfit: ["Quarter zip", "Denim", "Dark palette"],
  };
  for (const id of [
    "santal",
    "the-noir",
    "br540",
    "woody-sandal",
    "powder-tobacco",
  ])
    s = reducer(s, { type: "add", id });
  const recs = recommend(s, all);
  s.wears = Array.from({ length: 8 }, (_, i) => ({
    id: `demo-${i}`,
    at: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
    recommendation: recs[i % recs.length],
    rating: {
      stars: i % 3 === 0 ? 4 : 5,
      again: "Definitely",
      projection: "Perfect",
      longevity: 6,
      compliments: i % 3,
      note: "Illustrative demo wear.",
    },
  }));
  return s;
}

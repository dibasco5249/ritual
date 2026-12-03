export const families = [
  "Woody",
  "Amber",
  "Fresh",
  "Citrus",
  "Floral",
  "Musk",
  "Vanilla",
  "Tobacco",
  "Leather",
  "Aromatic",
  "Aquatic",
  "Oud",
  "Spicy",
  "Gourmand",
] as const;
export type Family = (typeof families)[number];
export type Season = "Spring" | "Summer" | "Fall" | "Winter";
export type Category = "Men" | "Women" | "Unisex" | "Not specified";
export type Fragrance = {
  id: string;
  brand: string;
  name: string;
  concentration: string;
  category: Category;
  families: Family[];
  accords: string[];
  notes: { top: string[]; middle: string[]; base: string[] };
  seasons: Season[];
  occasions: string[];
  dayparts: ("Day" | "Evening")[];
  intensity: number;
  sweetness: number;
  freshness: number;
  longevity: [number, number];
  color: string;
  source:
    | "Illustrative seed"
    | "User entered"
    | "Licensed feed"
    | "Brand reference"
    | "Web research";
  keyNotes?: string[];
  research?: {
    sources: { title: string; url: string }[];
    checkedAt: string;
    limitations: string;
  };
  tier: "Niche" | "Designer" | "Affordable" | "Inspired by" | "Not specified";
  referencePrice?: number;
};
export type Owned = {
  photo?: string;
  fragranceId: string;
  addedAt: string;
  favorite: boolean;
  notes: string;
  bottleSize?: number;
  remaining?: number;
  observedLongevity?: number;
};
export type Context = {
  city: string;
  temperature: number;
  humidity: number;
  conditions: string;
  season: Season;
  daypart: "Day" | "Evening";
  occasion: string;
  outfit: string[];
  indoors: boolean;
  weatherSource: "Manual" | "Live";
  residual: "Reset" | "Avoid mixing" | "Still wearing";
  residualIds: string[];
};
export type Application = {
  fragranceId: string;
  sprays: number;
  zones: string[];
};
export type Recommendation = {
  id: string;
  items: Application[];
  score: number;
  compatibility: number;
  reasons: string[];
  longevity: [number, number];
  projection: string;
  context: Context;
  source: "Stylist" | "Custom";
};
export type Rating = {
  stars: number;
  again?: "Definitely" | "Maybe" | "No";
  projection?: "Too weak" | "Perfect" | "Too strong";
  longevity?: number;
  compliments?: number;
  fit?: number;
  note: string;
};
export type Wear = {
  id: string;
  at: string;
  endedAt?: string;
  recommendation: Recommendation;
  rating?: Rating;
};
export type Combination = {
  id: string;
  name: string;
  items: Application[];
  notes: string;
};
export type Profile = {
  name: string;
  preferences: Family[];
  avoid: Family[];
  sensitive: boolean;
  noClothing: boolean;
  private: boolean;
  notifications: {
    rating: boolean;
    daily: boolean;
    reapply: boolean;
    evening: boolean;
  };
};
export type Routine = {
  weatherMode: "manual" | "location" | "city";
  morningHour: number;
  eveningHour: number;
  weatherUpdatedAt?: string;
  weatherError?: string;
  eveningForecast?: {
    at: string;
    temperature: number;
    humidity: number;
    conditions: string;
  };
};
export type State = {
  version: 1;
  onboarded: boolean;
  demo: boolean;
  profile: Profile;
  owned: Owned[];
  customCatalog: Fragrance[];
  wears: Wear[];
  combinations: Combination[];
  skips: string[];
  context: Context;
  routine: Routine;
};
export type DNA = {
  values: Record<Family, number>;
  confidence: number;
  ratings: number;
};
export type Offer = {
  id: string;
  fragranceId: string;
  retailer: string;
  url: string;
  affiliate: boolean;
  price?: number;
  currency: string;
  checkedAt: string;
  available: boolean;
};

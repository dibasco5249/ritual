import { z } from "zod";
import { families } from "./types";
const family = z.enum(families),
  season = z.enum(["Spring", "Summer", "Fall", "Winter"]);
export const fragranceSchema = z.object({
  id: z.string().min(1).max(100),
  brand: z.string().min(1).max(100),
  name: z.string().min(1).max(150),
  concentration: z.string(),
  category: z.enum(["Men", "Women", "Unisex", "Not specified"]),
  families: z.array(family),
  accords: z.array(z.string()),
  notes: z.object({
    top: z.array(z.string()),
    middle: z.array(z.string()),
    base: z.array(z.string()),
  }),
  seasons: z.array(season),
  occasions: z.array(z.string()),
  dayparts: z.array(z.enum(["Day", "Evening"])),
  intensity: z.number().min(1).max(5),
  sweetness: z.number().min(1).max(5),
  freshness: z.number().min(1).max(5),
  longevity: z.tuple([z.number().min(0), z.number().min(0)]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  source: z.enum([
    "Illustrative seed",
    "User entered",
    "Licensed feed",
    "Brand reference",
    "Web research",
  ]),
  keyNotes: z.array(z.string().max(100)).max(30).optional(),
  research: z
    .object({
      sources: z
        .array(
          z.object({
            title: z.string().min(1).max(200),
            url: z
              .url()
              .max(2000)
              .refine((v) => {
                const u = new URL(v);
                return u.protocol === "https:" && !u.username && !u.password;
              }),
          }),
        )
        .min(1)
        .max(6),
      checkedAt: z.iso.datetime(),
      limitations: z.string().max(1000),
    })
    .optional(),
  tier: z.enum([
    "Niche",
    "Designer",
    "Affordable",
    "Inspired by",
    "Not specified",
  ]),
  referencePrice: z.number().nonnegative().optional(),
});
const context = z.object({
  city: z.string(),
  temperature: z.number().finite(),
  humidity: z.number().min(0).max(100),
  conditions: z.string(),
  season,
  daypart: z.enum(["Day", "Evening"]),
  occasion: z.string(),
  outfit: z.array(z.string()),
  indoors: z.boolean(),
  weatherSource: z.enum(["Manual", "Live"]),
  residual: z.enum(["Reset", "Avoid mixing", "Still wearing"]),
  residualIds: z.array(z.string()),
});
const item = z.object({
  fragranceId: z.string(),
  sprays: z.number().int().min(1).max(3),
  zones: z.array(z.string()).min(1).max(3),
});
const recommendation = z.object({
  id: z.string(),
  items: z.array(item).min(1).max(3),
  score: z.number().min(0).max(100),
  compatibility: z.number().min(0).max(100),
  reasons: z.array(z.string()),
  longevity: z.tuple([z.number(), z.number()]),
  projection: z.string(),
  context,
  source: z.enum(["Stylist", "Custom"]),
});
const rating = z.object({
  stars: z.number().int().min(1).max(5),
  again: z.enum(["Definitely", "Maybe", "No"]).optional(),
  projection: z.enum(["Too weak", "Perfect", "Too strong"]).optional(),
  longevity: z.number().min(0).max(48).optional(),
  compliments: z.number().int().min(0).max(3).optional(),
  fit: z.number().int().min(1).max(5).optional(),
  note: z.string(),
});
export const stateSchema = z.object({
  version: z.literal(1),
  onboarded: z.boolean(),
  demo: z.boolean(),
  profile: z.object({
    name: z.string(),
    preferences: z.array(family),
    avoid: z.array(family),
    sensitive: z.boolean(),
    noClothing: z.boolean(),
    private: z.literal(true),
    notifications: z.object({
      rating: z.boolean(),
      daily: z.boolean(),
      reapply: z.boolean(),
      evening: z.boolean().default(false),
    }),
  }),
  owned: z.array(
    z.object({
      fragranceId: z.string(),
      photo: z
        .string()
        .max(300000)
        .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)
        .optional(),
      addedAt: z.string(),
      favorite: z.boolean(),
      notes: z.string(),
      bottleSize: z.number().positive().optional(),
      remaining: z.number().min(0).max(100).optional(),
      observedLongevity: z.number().optional(),
    }),
  ),
  customCatalog: z.array(fragranceSchema),
  wears: z.array(
    z.object({
      id: z.string(),
      at: z.string(),
      recommendation,
      endedAt: z.iso.datetime().optional(),
      rating: rating.optional(),
    }),
  ),
  combinations: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      items: z.array(item),
      notes: z.string(),
    }),
  ),
  skips: z.array(z.string()),
  context,
  routine: z
    .object({
      weatherMode: z.enum(["manual", "location", "city"]).default("manual"),
      morningHour: z.number().int().min(7).max(11).default(8),
      eveningHour: z.number().int().min(16).max(21).default(18),
      weatherUpdatedAt: z.string().optional(),
      weatherError: z.string().optional(),
      eveningForecast: z
        .object({
          at: z.string(),
          temperature: z.number().finite(),
          humidity: z.number().min(0).max(100),
          conditions: z.string(),
        })
        .optional(),
    })
    .default({ weatherMode: "manual", morningHour: 8, eveningHour: 18 }),
});

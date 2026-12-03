import { z } from "zod";
import { Context, Routine, Season } from "../domain/types";
export type WeatherResult = {
  context: Partial<Context>;
  eveningForecast?: Routine["eveningForecast"];
  updatedAt: string;
};
const reading = z.object({
  temperature_2m: z.number().finite(),
  relative_humidity_2m: z.number().min(0).max(100),
  weather_code: z.number(),
  is_day: z.number(),
  time: z.number(),
});
const forecastSchema = z.object({
  current: reading,
  utc_offset_seconds: z.number(),
  hourly: z
    .object({
      time: z.array(z.number()),
      temperature_2m: z.array(z.number().nullable()),
      relative_humidity_2m: z.array(z.number().nullable()),
      weather_code: z.array(z.number().nullable()),
    })
    .optional(),
});
export function conditions(code: number) {
  if (code === 0) return "Clear";
  if (code <= 3) return "Cloudy";
  if (code === 45 || code === 48) return "Fog";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if (code >= 95) return "Thunderstorms";
  return "Rain";
}
export function decodeWeather(
  input: unknown,
  latitude: number,
  city: string,
): WeatherResult {
  const data = forecastSchema.parse(input),
    w = data.current;
  const date = new Date((w.time + data.utc_offset_seconds) * 1000);
  const month = date.getUTCMonth();
  const north: Season =
    month >= 2 && month <= 4
      ? "Spring"
      : month >= 5 && month <= 7
        ? "Summer"
        : month >= 8 && month <= 10
          ? "Fall"
          : "Winter";
  const south: Record<Season, Season> = {
    Spring: "Fall",
    Summer: "Winter",
    Fall: "Spring",
    Winter: "Summer",
  };
  const today = date.toISOString().slice(0, 10);
  const i =
    data.hourly?.time.findIndex((t) => {
      const d = new Date((t + data.utc_offset_seconds) * 1000);
      return d.getUTCHours() === 18 && d.toISOString().startsWith(today);
    }) ?? -1;
  const h = data.hourly;
  const evening =
    h &&
    i >= 0 &&
    h.temperature_2m[i] != null &&
    h.relative_humidity_2m[i] != null &&
    h.weather_code[i] != null
      ? {
          at: new Date(h.time[i] * 1000).toISOString(),
          temperature: h.temperature_2m[i]!,
          humidity: h.relative_humidity_2m[i]!,
          conditions: conditions(h.weather_code[i]!),
        }
      : undefined;
  return {
    context: {
      city,
      temperature: w.temperature_2m,
      humidity: w.relative_humidity_2m,
      conditions: conditions(w.weather_code),
      daypart: w.is_day ? "Day" : "Evening",
      season: latitude < 0 ? south[north] : north,
      weatherSource: "Live",
    },
    eveningForecast: evening,
    updatedAt: new Date().toISOString(),
  };
}
async function json(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok)
      throw Error(
        "Weather is unavailable right now. Your previous context is kept; you can set it manually.",
      );
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}
async function forecast(
  latitude: number,
  longitude: number,
  city: string,
): Promise<WeatherResult> {
  // Coarsen before transmission; exact device coordinates are never saved.
  const lat = Math.round(latitude * 10) / 10,
    lon = Math.round(longitude * 10) / 10;
  const query = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,relative_humidity_2m,weather_code,is_day",
    hourly: "temperature_2m,relative_humidity_2m,weather_code",
    forecast_days: "2",
    timezone: "auto",
    timeformat: "unixtime",
  });
  return decodeWeather(
    await json(`https://api.open-meteo.com/v1/forecast?${query}`),
    lat,
    city,
  );
}
export async function weatherForCity(city: string) {
  if (city.trim().length < 2) throw Error("Enter a city to find its weather.");
  const result = z
    .object({
      results: z
        .array(
          z.object({
            latitude: z.number().min(-90).max(90),
            longitude: z.number().min(-180).max(180),
            name: z.string(),
            admin1: z.string().optional(),
            country: z.string().optional(),
          }),
        )
        .optional(),
    })
    .parse(
      await json(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1&language=en&format=json`,
      ),
    );
  const place = result.results?.[0];
  if (!place)
    throw Error("City not found. Try a nearby city or enter weather manually.");
  return forecast(
    place.latitude,
    place.longitude,
    [place.name, place.admin1 || place.country].filter(Boolean).join(", "),
  );
}
export async function weatherForLocation(prompt: boolean) {
  const L = await import("expo-location");
  const permission = prompt
    ? await L.requestForegroundPermissionsAsync()
    : await L.getForegroundPermissionsAsync();
  if (!permission.granted)
    throw Error(
      "Location is off. You can choose a city or enable location in your device settings.",
    );
  let timer: ReturnType<typeof setTimeout> | undefined;
  const position = await Promise.race([
    L.getCurrentPositionAsync({ accuracy: L.Accuracy.Low }),
    new Promise<never>(
      (_, reject) =>
        (timer = setTimeout(
          () =>
            reject(
              Error("Location took too long. Try again or choose a city."),
            ),
          15000,
        )),
    ),
  ]).finally(() => clearTimeout(timer));
  return forecast(
    position.coords.latitude,
    position.coords.longitude,
    "Near you",
  );
}

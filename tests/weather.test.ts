import { describe, it, expect, vi, afterEach } from "vitest";
import {
  decodeWeather,
  conditions,
  weatherForCity,
  weatherForLocation,
} from "../src/services/weather";
const location = vi.hoisted(() => ({
  requestForegroundPermissionsAsync: vi.fn(),
  getForegroundPermissionsAsync: vi.fn(),
  getCurrentPositionAsync: vi.fn(),
  Accuracy: { Low: 2 },
}));
vi.mock("expo-location", () => location);
const time = Date.UTC(2026, 9, 7, 10) / 1000;
const reading = {
  current: {
    time,
    temperature_2m: 0,
    relative_humidity_2m: 0,
    weather_code: 45,
    is_day: 1,
  },
  utc_offset_seconds: 0,
  hourly: {
    time: [time + 8 * 3600],
    temperature_2m: [12],
    relative_humidity_2m: [70],
    weather_code: [3],
  },
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
describe("Real weather boundary", () => {
  it("preserves zero values and maps fog correctly", () => {
    const result = decodeWeather(reading, 40, "Test city");
    expect(result.context.temperature).toBe(0);
    expect(result.context.humidity).toBe(0);
    expect(result.context.conditions).toBe("Fog");
    expect(result.eveningForecast?.temperature).toBe(12);
  });
  it("supports the southern hemisphere and rejects corrupt readings", () => {
    expect(decodeWeather(reading, -33, "Test").context.season).toBe("Spring");
    expect(() =>
      decodeWeather({ ...reading, current: {} }, 0, "Test"),
    ).toThrow();
    expect(conditions(95)).toBe("Thunderstorms");
  });
  it("handles a missing city without inventing weather", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, json: async () => ({ results: [] }) })),
    );
    await expect(weatherForCity("nonesuch")).rejects.toThrow("City not found");
  });
  it("never reads or transmits location after permission denial", async () => {
    location.requestForegroundPermissionsAsync.mockResolvedValue({
      granted: false,
    });
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await expect(weatherForLocation(true)).rejects.toThrow("Location is off");
    expect(location.getCurrentPositionAsync).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rounds coordinates before sending and does not persist them", async () => {
    location.getForegroundPermissionsAsync.mockResolvedValue({ granted: true });
    location.getCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: 37.789123, longitude: -122.421789 },
    });
    const fetch = vi.fn(async (_url: string) => ({
      ok: true,
      json: async () => reading,
    }));
    vi.stubGlobal("fetch", fetch);
    const result = await weatherForLocation(false);
    const url = String(fetch.mock.calls[0][0]);
    expect(url).toContain("latitude=37.8");
    expect(url).toContain("longitude=-122.4");
    expect(JSON.stringify(result)).not.toContain("37.789");
    expect(location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });
  it("reports provider failure and leaves manual context available", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false })),
    );
    await expect(weatherForCity("Oakland")).rejects.toThrow("manually");
  });
});

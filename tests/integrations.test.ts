vi.mock("../src/services/weather", () => ({
  weatherForCity: vi.fn(async () => ({
    context: { city: "Oakland", temperature: 18 },
  })),
}));
import { it, expect, vi } from "vitest";
vi.mock("../src/services/supabase", () => ({ supabase: null }));
vi.mock("react-native", () => ({
  Platform: { OS: "web" },
  Linking: { openURL: vi.fn(async () => {}) },
  Share: { share: vi.fn(async () => {}) },
}));
import { Linking } from "react-native";
import {
  openOffer,
  loadOffers,
  vision,
  weather,
} from "../src/services/integrations";
import { Offer } from "../src/domain/types";
const offer: Offer = {
  id: "test",
  fragranceId: "sample",
  retailer: "Test retailer",
  url: "https://example.com/product",
  affiliate: true,
  currency: "USD",
  checkedAt: "2026-10-06T00:00:00Z",
  available: true,
};
it("opens a configured HTTPS retailer offer on explicit action", async () => {
  await openOffer(offer);
  expect(Linking.openURL).toHaveBeenCalledWith("https://example.com/product");
});
it("rejects executable and unencrypted retailer links", async () => {
  for (const url of ["javascript:alert(1)", "http://example.com"])
    await expect(openOffer({ ...offer, url })).rejects.toThrow("secure");
});
it("does not open unavailable offers", async () => {
  await expect(openOffer({ ...offer, available: false })).rejects.toThrow(
    "unavailable",
  );
});
it("returns no fabricated offers when cloud is disconnected", async () =>
  expect(await loadOffers("sample")).toEqual([]));
it("does not upload a photo when vision is unconfigured", async () =>
  await expect(
    vision.analyze("file:///private/photo.jpg", "bottles"),
  ).rejects.toThrow("No photo was uploaded"));
it("loads city weather without a cloud account", async () =>
  expect(await weather.get("Oakland")).toEqual({
    city: "Oakland",
    temperature: 18,
  }));

import { Linking, Platform, Share } from "react-native";
import { supabase } from "./supabase";
import { Context, Offer } from "../domain/types";
export interface WeatherProvider {
  get(city: string): Promise<Partial<Context>>;
}
export const weather: WeatherProvider = {
  async get(city) {
    const { weatherForCity } = await import("./weather");
    return (await weatherForCity(city)).context;
  },
};
export type VisionResult =
  | {
      kind: "bottles";
      candidates: {
        fragranceId: string;
        confidence: number;
        alternatives: string[];
      }[];
    }
  | { kind: "outfit"; tags: string[] };
export interface VisionProvider {
  analyze(uri: string, kind: "bottles" | "outfit"): Promise<VisionResult>;
}
export const vision: VisionProvider = {
  async analyze(uri, kind) {
    if (!supabase || process.env.EXPO_PUBLIC_VISION_ENABLED !== "true")
      throw Error(
        "Photo analysis is not connected yet. Use search or outfit tags. No photo was uploaded.",
      );
    const { manipulateAsync, SaveFormat } =
      await import("expo-image-manipulator");
    const photo = await manipulateAsync(uri, [{ resize: { width: 1024 } }], {
      compress: 0.65,
      format: SaveFormat.JPEG,
      base64: true,
    });
    const { data, error } = await supabase.functions.invoke("analyze-image", {
      body: { image: photo.base64, kind },
    });
    if (error) throw Error("Analysis failed. You can enter details manually.");
    return data;
  },
};
export async function pickPhoto(camera = false) {
  const Picker = await import("expo-image-picker");
  const permission = camera
    ? await Picker.requestCameraPermissionsAsync()
    : await Picker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted)
    throw Error("Photo access was declined. You can continue manually.");
  const result = camera
    ? await Picker.launchCameraAsync({ quality: 0.7 })
    : await Picker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.7,
      });
  return result.canceled ? null : result.assets[0].uri;
}
export const events = [
  "app_opened",
  "onboarding_completed",
  "fragrance_added",
  "fragrance_removed",
  "shelf_scan_started",
  "shelf_scan_completed",
  "recommendation_requested",
  "recommendation_viewed",
  "recommendation_accepted",
  "wear_logged",
  "wear_rated",
  "combination_created",
  "outfit_scanned",
  "purchase_recommendation_viewed",
  "affiliate_clicked",
  "share_card_created",
  "share_started",
  "notification_opened",
  "collection_gap_viewed",
] as const;
export interface Analytics {
  track(
    event: (typeof events)[number],
    properties?: Record<string, number | boolean>,
  ): void;
}
// Disabled adapter by default. Never include location, photos, account IDs or free text.
export const analytics: Analytics = { track() {} };
export const crashReporter = {
  capture(error: Error) {
    if (__DEV__) console.warn(error.message);
  },
};
export async function openOffer(offer: Offer) {
  if (!offer.available) throw Error("This offer is unavailable.");
  const url = new URL(offer.url);
  if (url.protocol !== "https:")
    throw Error("Only secure retailer links are supported.");
  await Linking.openURL(url.toString());
  analytics.track("affiliate_clicked", { affiliate: offer.affiliate });
}
export async function loadOffers(id: string): Promise<Offer[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("product_offers")
    .select("*")
    .eq("fragrance_id", id)
    .eq("available", true);
  if (error) throw error;
  return (data || []).map((o) => ({
    id: o.id,
    fragranceId: o.fragrance_id,
    retailer: o.retailer_name,
    url: o.url,
    affiliate: o.affiliate,
    price: o.price,
    currency: o.currency,
    checkedAt: o.checked_at,
    available: o.available,
  }));
}
export async function cancelNotifications(category?: string) {
  if (Platform.OS === "web") return;
  const N = await import("expo-notifications");
  for (const n of await N.getAllScheduledNotificationsAsync())
    if (!category || n.content.data?.category === category)
      await N.cancelScheduledNotificationAsync(n.identifier);
}
export async function exportData(data: unknown) {
  const json = JSON.stringify(data, null, 2);
  if (Platform.OS === "web") {
    const blob = new Blob([json], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ritual-data.json";
    a.click();
    URL.revokeObjectURL(a.href);
    return;
  }
  const { File, Paths } = await import("expo-file-system");
  const file = new File(Paths.cache, "ritual-data.json");
  file.write(json);
  const Sharing = await import("expo-sharing");
  await Sharing.shareAsync(file.uri, { mimeType: "application/json" });
  file.delete();
}
export async function shareText(message: string) {
  await Share.share({ message });
}

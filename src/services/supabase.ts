import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Platform, AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
const storage = {
  async getItem(key: string) {
    if (Platform.OS === "web") return AsyncStorage.getItem(key);
    const count = Number(await SecureStore.getItemAsync(`${key}.count`));
    if (!count) return null;
    const chunks = await Promise.all(
      Array.from({ length: count }, (_, i) =>
        SecureStore.getItemAsync(`${key}.${i}`),
      ),
    );
    return chunks.some((c) => c === null) ? null : chunks.join("");
  },
  async setItem(key: string, value: string) {
    if (Platform.OS === "web") return AsyncStorage.setItem(key, value);
    await this.removeItem(key);
    const chunks = value.match(/.{1,1500}/gs) || [];
    for (let i = 0; i < chunks.length; i++)
      await SecureStore.setItemAsync(`${key}.${i}`, chunks[i]);
    await SecureStore.setItemAsync(`${key}.count`, String(chunks.length));
  },
  async removeItem(key: string) {
    if (Platform.OS === "web") return AsyncStorage.removeItem(key);
    const count = Number(await SecureStore.getItemAsync(`${key}.count`));
    for (let i = 0; i < count; i++)
      await SecureStore.deleteItemAsync(`${key}.${i}`);
    await SecureStore.deleteItemAsync(`${key}.count`);
  },
};
export const cloudConfigured = Boolean(
  process.env.EXPO_PUBLIC_SUPABASE_URL &&
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
);
export const supabase = cloudConfigured
  ? createClient(
      process.env.EXPO_PUBLIC_SUPABASE_URL!,
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          storage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      },
    )
  : null;
if (Platform.OS !== "web")
  AppState.addEventListener("change", (s) => {
    if (s === "active") supabase?.auth.startAutoRefresh();
    else supabase?.auth.stopAutoRefresh();
  });
export async function emailCode(email: string) {
  if (!supabase)
    throw Error(
      "Connect Supabase to enable accounts. Local mode is available.",
    );
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true },
  });
  if (error) throw error;
}
export async function verifyCode(email: string, token: string) {
  if (!supabase) throw Error("Accounts unavailable");
  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email",
  });
  if (error) throw error;
}
export async function appleLogin() {
  if (!supabase) throw Error("Connect Supabase first.");
  const Apple = await import("expo-apple-authentication");
  const Crypto = await import("expo-crypto");
  const rawNonce = Crypto.randomUUID();
  const nonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce,
  );
  const credential = await Apple.signInAsync({
    requestedScopes: [
      Apple.AppleAuthenticationScope.EMAIL,
      Apple.AppleAuthenticationScope.FULL_NAME,
    ],
    nonce,
  });
  if (!credential.identityToken)
    throw Error("Apple did not return a sign-in token.");
  const { error } = await supabase.auth.signInWithIdToken({
    provider: "apple",
    token: credential.identityToken,
    nonce: rawNonce,
  });
  if (error) throw error;
  // Exchange authorization code server-side to retain an encrypted refresh token for revocation.
  if (credential.authorizationCode) {
    const result = await supabase.functions.invoke("apple-token", {
      body: { code: credential.authorizationCode },
    });
    if (result.error)
      throw Error(
        "Signed in, but Apple token setup failed. Retry Apple sign-in before using cloud storage.",
      );
  }
}

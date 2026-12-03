import { brand } from "../config/brand";
import React, { useState } from "react";
import { Platform } from "react-native";
import { router } from "expo-router";
import {
  emailCode,
  verifyCode,
  appleLogin,
  cloudConfigured,
} from "../services/supabase";
import { Screen, Txt, Field, Button, Notice } from "../components/ui";
export default function Auth() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen
      back
      eyebrow="YOUR WARDROBE, WITH YOU"
      title={`Welcome to ${brand.name}.`}
    >
      <Txt muted>
        Keep using your wardrobe on this device, or sign in to save a private
        cloud backup.
      </Txt>
      <Notice text="Guest and signed-in wardrobes are separate. Export your guest data before switching. Cloud backups are explicit: save or load them from your profile." />
      {!cloudConfigured && (
        <Notice text="Accounts are not configured in this build. Local mode remains fully available." />
      )}
      <Field
        label="Email address"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      {sent && (
        <Field
          label="Email verification code"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          autoComplete="one-time-code"
        />
      )}
      <Button
        busy={busy}
        disabled={!cloudConfigured || !email.includes("@")}
        title={sent ? "Verify & sign in" : "Send sign-in code"}
        onPress={() =>
          void run(async () => {
            if (sent) {
              await verifyCode(email.trim(), code.trim());
              router.replace("/");
            } else {
              await emailCode(email.trim());
              setSent(true);
            }
          })
        }
      />
      {sent && (
        <Button
          secondary
          title="Send another code"
          busy={busy}
          onPress={() => void run(() => emailCode(email.trim()))}
        />
      )}{" "}
      {Platform.OS === "ios" && cloudConfigured && (
        <Button
          secondary
          title="Sign in with Apple"
          onPress={() =>
            void run(async () => {
              await appleLogin();
              router.replace("/");
            })
          }
        />
      )}{" "}
      {error.length > 0 && <Notice text={error} />}
      <Button
        secondary
        title="Continue on this device"
        onPress={() => router.back()}
      />
    </Screen>
  );
}

import { brand } from "../config/brand";
import React, { useState } from "react";
import { View, Switch } from "react-native";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import { dna } from "../domain/engine";
import { families, State } from "../domain/types";
import {
  Screen,
  Txt,
  Label,
  Card,
  Button,
  Meter,
  Chip,
  Field,
  styles,
  Notice,
} from "../components/ui";
import { exportData, cancelNotifications } from "../services/integrations";
import { initialState } from "../domain/state";

import { chooseBackup } from "../services/backup";
export default function Profile() {
  const {
    state,
    dispatch,
    all,
    userId,
    sync,
    reloadCloud,
    signOut,
    deleteAccount,
  } = useStore();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [backup, setBackup] = useState<State | null>(null);
  const [action, setAction] = useState<"history" | "account" | "cloud" | null>(
    null,
  );
  const d = dna(state, all);
  const ranked = Object.entries(d.values).sort((a, b) => b[1] - a[1]);
  const rated = state.wears.filter((w) => w.rating);
  const counts = state.wears
    .flatMap((w) => w.recommendation.items.map((i) => i.fragranceId))
    .reduce<Record<string, number>>(
      (a, id) => ({ ...a, [id]: (a[id] || 0) + 1 }),
      {},
    );
  const most = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const run = async (fn: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await fn();
      setMessage(success);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen eyebrow="YOUR TASTE, TAKING SHAPE" title="Scent DNA.">
      {state.demo && (
        <Notice text="DEMO · Includes illustrative personal wear history." />
      )}
      <Card>
        <View style={styles.row}>
          <View>
            <Label>PROFILE CONFIDENCE</Label>
            <Txt serif size={40}>
              {d.confidence}%
            </Txt>
          </View>
          <Txt size={12} muted>
            {d.ratings} rated wears
          </Txt>
        </View>
        <Txt muted size={12}>
          Confidence reflects data volume, not prediction accuracy.{" "}
          {d.ratings < 12
            ? `Rate ${Math.min(3, 12 - d.ratings)} more wears to give your profile more context.`
            : "Keep exploring at your own pace."}
        </Txt>
      </Card>
      {ranked.map(([f, value]) => (
        <Meter key={f} label={f} value={value} />
      ))}
      <Txt muted size={11}>
        Relative preference scores with a five-observation prior. Ratings shape
        your profile gradually.
      </Txt>
      <Card>
        <Label>YOUR SCENT STORY</Label>
        <Txt serif size={23}>
          {most
            ? all.find((p) => p.id === most[0])?.name
            : "Your signature is still unfolding"}
        </Txt>
        <Txt muted size={13}>
          {most
            ? `${most[1]} wears · your most-worn scent`
            : "Log a wear to start your personal analytics."}
        </Txt>
        <View style={styles.row}>
          <Txt>{state.wears.length} wears</Txt>
          <Txt>
            {rated.length
              ? (
                  rated.reduce((n, w) => n + w.rating!.stars, 0) / rated.length
                ).toFixed(1)
              : "—"}{" "}
            average ★
          </Txt>
        </View>
        <Txt muted size={13}>
          {state.wears.reduce((s, w) => s + (w.rating?.compliments || 0), 0)}{" "}
          self-reported compliments
        </Txt>
        {new Set(state.wears.map((w) => w.recommendation.id)).size >= 25 && (
          <Label>EXPLORER · 25 DISTINCT SCENTS</Label>
        )}
      </Card>
      <Field
        label="Display name"
        value={state.profile.name}
        onChangeText={(name) => dispatch({ type: "profile", patch: { name } })}
      />
      <Label>Families to avoid</Label>
      <View style={styles.wrap}>
        {families.map((f) => (
          <Chip
            key={f}
            label={f}
            selected={state.profile.avoid.includes(f)}
            onPress={() =>
              dispatch({
                type: "profile",
                patch: {
                  avoid: state.profile.avoid.includes(f)
                    ? state.profile.avoid.filter((x) => x !== f)
                    : [...state.profile.avoid, f],
                },
              })
            }
          />
        ))}
      </View>
      <View style={styles.row}>
        <Txt>Gentle single-scent suggestions</Txt>
        <Switch
          accessibilityLabel="Gentle single-scent suggestions"
          value={state.profile.sensitive}
          onValueChange={(sensitive) =>
            dispatch({ type: "profile", patch: { sensitive } })
          }
        />
      </View>
      <Notice text="Your profile and activity are private. Clothing application is not suggested. Public profiles and third-party tracking are disabled in this version." />
      <Button
        secondary
        title="Location & daily reminders"
        icon="notifications-outline"
        onPress={() => router.push("/routine")}
      />
      <Label>YOUR DATA, YOUR CALL</Label>
      <Button
        secondary
        title={userId ? "Signed in · back up now" : "Sign in / create account"}
        busy={busy}
        onPress={() =>
          userId ? void run(sync, "Cloud backup saved.") : router.push("/auth")
        }
      />
      {userId && (
        <>
          <Button
            secondary
            title="Load cloud backup"
            onPress={() => setAction("cloud")}
          />
          <Button
            secondary
            title="Sign out"
            onPress={() => void run(signOut, "Signed out.")}
          />
        </>
      )}
      <Button
        secondary
        title="Export my data"
        onPress={() => void run(() => exportData(state), "Export ready.")}
      />
      <Button
        secondary
        title="Restore a backup file"
        busy={busy}
        onPress={() =>
          void run(async () => {
            setBackup(await chooseBackup());
          }, "")
        }
      />
      {backup && (
        <Card>
          <Txt serif size={22}>
            Restore your wardrobe?
          </Txt>
          <Txt>
            {backup.owned.length} bottles · {backup.wears.length} wears ·{" "}
            {backup.combinations.length} saved pairings
          </Txt>
          <Txt muted>
            This replaces this device’s current profile. Export your current
            data first if you want to keep it. Reminders will be off until you
            enable them again. Your cloud backup stays unchanged until you back
            up manually.
          </Txt>
          <Button
            title="Replace with this backup"
            busy={busy}
            onPress={() =>
              void run(async () => {
                await cancelNotifications();
                dispatch({ type: "replace", state: backup });
                setBackup(null);
              }, "Backup restored.")
            }
          />
          <Button
            secondary
            title="Cancel restore"
            onPress={() => setBackup(null)}
          />
        </Card>
      )}
      <Button
        secondary
        title="Delete wear history"
        onPress={() => setAction("history")}
      />
      <Button
        secondary
        title={userId ? "Delete account & all data" : "Erase local data"}
        onPress={() => setAction("account")}
      />
      {action && (
        <Card>
          <Txt serif size={22}>
            {action === "cloud"
              ? "Replace local data?"
              : "This cannot be undone."}
          </Txt>
          <Txt muted size={13}>
            {action === "cloud"
              ? "Export local changes first. Loading a backup replaces this device’s current wardrobe."
              : action === "history"
                ? "Removes your wear history and learned rating data. If signed in, the deletion will also update your cloud backup."
                : "Deletes your account and associated data, or this device’s local profile if you are not signed in."}
          </Txt>
          <Field
            label="Type CONFIRM"
            value={confirm}
            onChangeText={setConfirm}
          />
          <Button
            title="Confirm action"
            disabled={confirm !== "CONFIRM"}
            busy={busy}
            onPress={() =>
              void run(async () => {
                if (action === "cloud") await reloadCloud();
                else if (action === "history") {
                  dispatch({ type: "clearHistory" });
                  if (userId) await sync();
                  await cancelNotifications("rating");
                  await cancelNotifications("reapply");
                } else await deleteAccount();
                setAction(null);
                setConfirm("");
              }, "Done.")
            }
          />
          <Button
            secondary
            title="Cancel"
            onPress={() => {
              setAction(null);
              setConfirm("");
            }}
          />
        </Card>
      )}
      {state.demo && (
        <Button
          secondary
          title="Leave demo & start fresh"
          onPress={() => dispatch({ type: "replace", state: initialState() })}
        />
      )}
      <Button
        secondary
        title="Privacy, terms & support"
        onPress={() => router.push("/legal")}
      />
      {message.length > 0 && <Notice text={message} />}
      <Button
        secondary
        title="How to use RITUAL"
        onPress={() => router.push("/help")}
      />
      <Label>
        {brand.name.toUpperCase()} {brand.version} · ALWAYS FREE
      </Label>
    </Screen>
  );
}

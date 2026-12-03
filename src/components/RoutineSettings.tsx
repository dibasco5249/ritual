import React, { useState } from "react";
import { View, Switch, Platform, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useStore } from "../state/Store";
import { requestReminders, sendTestReminder } from "../services/reminders";
import { Label, Txt, Notice, Chip, Button, Card, styles, useTheme } from "./ui";
export default function RoutineSettings() {
  const { state, dispatch } = useStore();
  const t = useTheme();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const enabled = Object.values(state.profile.notifications).filter(
    Boolean,
  ).length;
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await fn();
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Could not update reminders.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: 18 }}>
      <Card style={{ backgroundColor: t.tint, borderWidth: 0 }}>
        <Ionicons name="notifications-outline" size={26} color={t.accent} />
        <Txt serif size={24}>
          {enabled
            ? "A little nudge, on your terms."
            : "Your day, on a good note."}
        </Txt>
        <Txt muted size={14}>
          A morning pick. An evening plan. A check-in after you wear. Choose the
          reminders that work for you.
        </Txt>
        {!enabled && (
          <Button
            title="Enable daily reminders"
            busy={busy}
            onPress={() =>
              void run(async () => {
                await requestReminders();
                dispatch({
                  type: "profile",
                  patch: {
                    notifications: {
                      daily: true,
                      evening: true,
                      rating: true,
                      reapply: true,
                    },
                  },
                });
                setMessage("Reminders enabled. Choose your times below.");
              })
            }
          />
        )}
        <Txt size={12} muted>
          {enabled
            ? `${enabled} reminder types enabled. iPhone notification permission is also required.`
            : "Suggested schedule: 8 AM and 6 PM. Change it below."}
        </Txt>
      </Card>
      <Card>
        {(
          [
            [
              "daily",
              "Morning pick",
              "Start the day with a scent from your wardrobe.",
              "sunny-outline",
            ],
            [
              "evening",
              "Evening plans",
              "Choose what to wear before heading out.",
              "moon-outline",
            ],
            [
              "reapply",
              "Scent check",
              "After logging a wear, check whether it needs a touch-up.",
              "time-outline",
            ],
            [
              "rating",
              "Rate your wear",
              "A quick review to improve your next suggestion.",
              "star-outline",
            ],
          ] as const
        ).map(([category, title, description, icon]) => (
          <View key={category} style={[styles.row, { paddingVertical: 10 }]}>
            <Ionicons name={icon} color={t.accent} size={21} />
            <View style={{ flex: 1, gap: 4 }}>
              <Txt style={{ fontWeight: "600" }}>{title}</Txt>
              <Txt muted size={12}>
                {description}
              </Txt>
            </View>
            <Switch
              accessibilityLabel={`${category} reminders`}
              trackColor={{ true: t.accent, false: t.line }}
              disabled={busy}
              value={state.profile.notifications[category]}
              onValueChange={(value) =>
                void run(async () => {
                  if (value) await requestReminders();
                  dispatch({
                    type: "profile",
                    patch: {
                      notifications: {
                        ...state.profile.notifications,
                        [category]: value,
                      },
                    },
                  });
                })
              }
            />
          </View>
        ))}
      </Card>
      <Label>Morning · your local time</Label>
      <View style={styles.wrap}>
        {[7, 8, 9, 10, 11].map((hour) => (
          <Chip
            key={hour}
            label={`${hour} AM`}
            selected={state.routine.morningHour === hour}
            onPress={() =>
              dispatch({ type: "routine", patch: { morningHour: hour } })
            }
          />
        ))}
      </View>
      <Label>Evening · your local time</Label>
      <View style={styles.wrap}>
        {[16, 17, 18, 19, 20, 21].map((hour) => (
          <Chip
            key={hour}
            label={`${hour - 12} PM`}
            selected={state.routine.eveningHour === hour}
            onPress={() =>
              dispatch({ type: "routine", patch: { eveningHour: hour } })
            }
          />
        ))}
      </View>
      <Txt muted size={12}>
        Wear check-ins stay quiet from 10 PM to 7 AM. Scent-check times are
        estimates, not instructions to add more fragrance.
      </Txt>
      <Button
        secondary
        title="Send a test reminder"
        busy={busy}
        icon="paper-plane-outline"
        onPress={() =>
          void run(async () => {
            await sendTestReminder();
            setMessage(
              "Test scheduled for 10 seconds from now. If it does not appear, check iPhone Settings and Focus mode.",
            );
          })
        }
      />
      {Platform.OS !== "web" && (
        <Button
          secondary
          title="Open notification settings"
          onPress={() =>
            void Linking.openSettings().catch(() =>
              setMessage(
                "Open iPhone Settings, then Notifications, then RITUAL.",
              ),
            )
          }
        />
      )}
      {message.length > 0 && <Notice text={message} />}
    </View>
  );
}

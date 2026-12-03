import { Platform } from "react-native";
import { Reminder } from "../domain/routine";
export async function requestReminders() {
  if (Platform.OS === "web")
    throw Error(
      "Phone reminders are available in the iPhone app. Your daily plan still works here.",
    );
  const N = await import("expo-notifications");
  const permission = await N.requestPermissionsAsync();
  if (
    !permission.granted &&
    permission.ios?.status !== N.IosAuthorizationStatus.PROVISIONAL
  )
    throw Error(
      "Notifications are off. Enable them in iPhone Settings to receive reminders.",
    );
}
export async function reconcileReminders(plan: Reminder[]) {
  if (Platform.OS === "web") return;
  const N = await import("expo-notifications");
  const permission = await N.getPermissionsAsync();
  const allowed =
    permission.granted ||
    permission.ios?.status === N.IosAuthorizationStatus.PROVISIONAL;
  const wanted = new Map((allowed ? plan : []).map((r) => [r.id, r]));
  const scheduled = await N.getAllScheduledNotificationsAsync();
  const unchanged = new Set<string>();
  for (const n of scheduled) {
    const r = wanted.get(n.identifier);
    if (r && n.content.data?.fingerprint === JSON.stringify(r))
      unchanged.add(n.identifier);
    else if (
      n.identifier.startsWith("ritual:") ||
      ["daily", "rating", "reapply", "evening"].includes(
        String(n.content.data?.category),
      )
    )
      await N.cancelScheduledNotificationAsync(n.identifier);
  }
  for (const r of wanted.values())
    if (!unchanged.has(r.id)) {
      await N.scheduleNotificationAsync({
        identifier: r.id,
        content: {
          title: r.title,
          body: r.body,
          sound: "default",
          data: {
            category: r.category,
            wearId: r.wearId || "",
            fingerprint: JSON.stringify(r),
          },
        },
        trigger:
          r.hour !== undefined
            ? {
                type: N.SchedulableTriggerInputTypes.DAILY,
                hour: r.hour,
                minute: 0,
              }
            : {
                type: N.SchedulableTriggerInputTypes.DATE,
                date: new Date(r.at!),
              },
      });
    }
}

export async function sendTestReminder() {
  await requestReminders();
  const N = await import("expo-notifications");
  await N.cancelScheduledNotificationAsync("ritual-test");
  await N.scheduleNotificationAsync({
    identifier: "ritual-test",
    content: {
      title: "Your RITUAL reminders are ready",
      body: "You're all set. Your chosen moments will appear here.",
      sound: "default",
    },
    trigger: {
      type: N.SchedulableTriggerInputTypes.DATE,
      date: new Date(Date.now() + 10000),
    },
  });
}

import { it, expect, vi, beforeEach } from "vitest";
const native = vi.hoisted(() => ({
  getPermissionsAsync: vi.fn(),
  getAllScheduledNotificationsAsync: vi.fn(),
  cancelScheduledNotificationAsync: vi.fn(),
  scheduleNotificationAsync: vi.fn(),
  requestPermissionsAsync: vi.fn(),
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DAILY: "daily", DATE: "date" },
}));
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));
vi.mock("expo-notifications", () => native);
import {
  reconcileReminders,
  requestReminders,
  sendTestReminder,
} from "../src/services/reminders";
const reminder = {
  id: "ritual:evening",
  category: "evening" as const,
  hour: 18,
  title: "Evening",
  body: "Plan tonight",
};
beforeEach(() => {
  vi.clearAllMocks();
  native.getPermissionsAsync.mockResolvedValue({ granted: true });
  native.getAllScheduledNotificationsAsync.mockResolvedValue([]);
});
it("does not duplicate unchanged notifications", async () => {
  native.getAllScheduledNotificationsAsync.mockResolvedValue([
    {
      identifier: reminder.id,
      content: {
        data: { fingerprint: JSON.stringify(reminder), category: "evening" },
      },
    },
  ]);
  await reconcileReminders([reminder]);
  expect(native.scheduleNotificationAsync).not.toHaveBeenCalled();
  expect(native.cancelScheduledNotificationAsync).not.toHaveBeenCalled();
});
it("cancels stale wear notifications when the plan changes", async () => {
  native.getAllScheduledNotificationsAsync.mockResolvedValue([
    {
      identifier: "ritual:rating:removed",
      content: { data: { category: "rating" } },
    },
  ]);
  await reconcileReminders([reminder]);
  expect(native.cancelScheduledNotificationAsync).toHaveBeenCalledWith(
    "ritual:rating:removed",
  );
  expect(native.scheduleNotificationAsync).toHaveBeenCalledWith(
    expect.objectContaining({
      identifier: reminder.id,
      trigger: { type: "daily", hour: 18, minute: 0 },
    }),
  );
});
it("does not request permission or schedule when disabled by the OS", async () => {
  native.getPermissionsAsync.mockResolvedValue({ granted: false });
  await reconcileReminders([reminder]);
  expect(native.scheduleNotificationAsync).not.toHaveBeenCalled();
  expect(native.requestPermissionsAsync).not.toHaveBeenCalled();
});
it("explains denied notification permission", async () => {
  native.requestPermissionsAsync.mockResolvedValue({ granted: false });
  await expect(requestReminders()).rejects.toThrow("Notifications are off");
});

it("schedules a ten-second test only after permission is granted", async () => {
  native.requestPermissionsAsync.mockResolvedValue({ granted: true });
  const now = Date.now();
  await sendTestReminder();
  const call = native.scheduleNotificationAsync.mock.calls[0][0];
  expect(call.identifier).toBe("ritual-test");
  expect(call.trigger.date.getTime()).toBeGreaterThanOrEqual(now + 10000);
  expect(call.trigger.date.getTime()).toBeLessThan(now + 11000);
  expect(native.cancelScheduledNotificationAsync).toHaveBeenCalledWith(
    "ritual-test",
  );
});
it("does not schedule a test when permission is denied", async () => {
  native.requestPermissionsAsync.mockResolvedValue({ granted: false });
  await expect(sendTestReminder()).rejects.toThrow("Notifications are off");
  expect(native.scheduleNotificationAsync).not.toHaveBeenCalled();
});

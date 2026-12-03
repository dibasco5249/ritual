import { useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import { reminderPlan, reminderRoute } from "../domain/routine";
import { reconcileReminders } from "../services/reminders";
import { weatherForCity, weatherForLocation } from "../services/weather";
let notificationQueue = Promise.resolve();
export default function DailyEffects() {
  const { state, all, dispatch } = useStore();
  const latest = useRef({ state, dispatch });
  useEffect(() => {
    latest.current = { state, dispatch };
  }, [state, dispatch]);
  const [tick, setTick] = useState(0);
  const plan = JSON.stringify(reminderPlan(state, all));
  useEffect(() => {
    let active = true;
    notificationQueue = notificationQueue
      .catch(() => {})
      .then(async () => {
        if (active) await reconcileReminders(JSON.parse(plan));
      })
      .catch(() => {
        if (active)
          latest.current.dispatch({
            type: "routine",
            patch: {
              weatherError:
                "Phone reminders could not be updated. Check notification permissions in your device settings.",
            },
          });
      });
    return () => {
      active = false;
    };
  }, [plan, tick]);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (value) => {
      if (value === "active") setTick((x) => x + 1);
    });
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (state.demo || state.routine.weatherMode === "manual") return;
    let active = true;
    const mode = state.routine.weatherMode;
    async function refresh() {
      const current = latest.current.state;
      if (
        Date.now() - new Date(current.routine.weatherUpdatedAt || 0).getTime() <
        30 * 60000
      )
        return;
      try {
        const result = await (mode === "location"
          ? weatherForLocation(false)
          : weatherForCity(current.context.city.split(",")[0]));
        if (!active || latest.current.state.routine.weatherMode !== mode)
          return;
        latest.current.dispatch({ type: "context", patch: result.context });
        latest.current.dispatch({
          type: "routine",
          patch: {
            weatherUpdatedAt: result.updatedAt,
            eveningForecast: result.eveningForecast,
            weatherError: undefined,
          },
        });
      } catch {
        if (active)
          latest.current.dispatch({
            type: "routine",
            patch: {
              weatherError:
                "Weather could not refresh. Your last conditions are shown; update them if your plans have changed.",
            },
          });
      }
    }
    void refresh();
    return () => {
      active = false;
    };
  }, [state.routine.weatherMode, state.demo, tick]);
  useEffect(() => {
    if (Platform.OS === "web") return;
    let active = true;
    let remove: (() => void) | undefined;
    void import("expo-notifications")
      .then(async (N) => {
        if (!active) return;
        N.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
          }),
        });
        const open = (
          response: import("expo-notifications").NotificationResponse,
        ) => {
          if (!active || !latest.current.state.onboarded) return;
          const data = response.notification.request.content.data || {};
          if (data.category === "daily")
            latest.current.dispatch({
              type: "context",
              patch: { daypart: "Day" },
            });
          router.push(reminderRoute(data, latest.current.state));
          N.clearLastNotificationResponse();
        };
        const subscription = N.addNotificationResponseReceivedListener(open);
        remove = () => subscription.remove();
        const previous = N.getLastNotificationResponse();
        if (previous) open(previous);
      })
      .catch(() => {});
    return () => {
      active = false;
      remove?.();
    };
  }, []);
  useEffect(
    () => () => {
      notificationQueue = notificationQueue
        .catch(() => {})
        .then(() => reconcileReminders([]));
    },
    [],
  );
  return null;
}

import { stateSchema } from "./validation";
import { State } from "./types";

export const MAX_BACKUP_BYTES = 10 * 1024 * 1024;

export function parseBackup(text: string): State {
  if (text.length > MAX_BACKUP_BYTES)
    throw Error("Choose a RITUAL backup smaller than 10 MB.");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw Error("This file is not valid JSON. Your current data is unchanged.");
  }
  const candidate =
    value && typeof value === "object" && "state" in value
      ? value.state
      : value;
  const result = stateSchema.safeParse(candidate);
  if (!result.success)
    throw Error(
      "This is not a supported RITUAL backup. Your current data is unchanged.",
    );
  const state = result.data;
  for (const ids of [
    state.owned.map((x) => x.fragranceId),
    state.customCatalog.map((x) => x.id),
    state.wears.map((x) => x.id),
    state.combinations.map((x) => x.id),
  ]) {
    if (new Set(ids).size !== ids.length)
      throw Error(
        "This backup contains duplicate records. Your current data is unchanged.",
      );
  }
  // Device permissions and scheduled reminders are not portable.
  return {
    ...state,
    profile: {
      ...state.profile,
      notifications: {
        rating: false,
        daily: false,
        reapply: false,
        evening: false,
      },
    },
    routine: {
      ...state.routine,
      weatherMode: "manual",
      weatherUpdatedAt: undefined,
      eveningForecast: undefined,
      weatherError: undefined,
    },
  };
}

export function localDateKey(at: string): string {
  const date = new Date(at);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

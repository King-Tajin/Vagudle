import strings from "../constants/strings";
import { DAILY_PATH, DAILY_SCHEDULE } from "./daily";
import { getPublicOrigin } from "./publicOrigin";

const STORAGE_KEY = "dailyCalendarReminders:v1";
const ONE_HOUR_MS = 60 * 60 * 1000;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;
const EVENT_DURATION_MS = 15 * 60 * 1000;

type StoredReminders = {
  hourUtc: number;
  offsetMinutes: number;
  eventIds: string[];
};

export type NativeCalendarResult = "ok" | "denied" | "failed";

const getPlugin = (): CapacitorCalendarPlugin | null => {
  if (typeof window === "undefined") return null;
  if (!window.Capacitor?.isNativePlatform?.()) return null;
  return window.Capacitor.Plugins?.Calendar ?? null;
};

const loadStored = (): StoredReminders | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredReminders>;
    if (
      typeof parsed.hourUtc !== "number" ||
      typeof parsed.offsetMinutes !== "number" ||
      !Array.isArray(parsed.eventIds)
    ) {
      return null;
    }
    return {
      hourUtc: parsed.hourUtc,
      offsetMinutes: parsed.offsetMinutes,
      eventIds: parsed.eventIds.filter((id) => typeof id === "string"),
    };
  } catch {
    return null;
  }
};

const saveStored = (stored: StoredReminders) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {}
};

const clearStored = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
};

const getNotesMarker = () => `${getPublicOrigin()}${DAILY_PATH}`;

const getNextOccurrenceMs = (
  utcWeekday: number,
  hourUtc: number,
  now: Date
): number => {
  const todayStart = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const daysAhead = (utcWeekday - now.getUTCDay() + 7) % 7;
  const start = todayStart + daysAhead * ONE_DAY_MS + hourUtc * ONE_HOUR_MS;
  return start <= now.getTime() ? start + 7 * ONE_DAY_MS : start;
};

const hasFullAccess = (status: CapacitorCalendarPermissionStatus) =>
  status.readCalendar === "granted" && status.writeCalendar === "granted";

const deleteEventsQuietly = async (
  plugin: CapacitorCalendarPlugin,
  ids: string[]
) => {
  await Promise.allSettled(ids.map(async (id) => plugin.deleteEvent({ id })));
};

const clearReminderEvents = async (plugin: CapacitorCalendarPlugin) => {
  await deleteEventsQuietly(plugin, loadStored()?.eventIds ?? []);
  try {
    await plugin.deleteEvent({ notes: getNotesMarker() });
  } catch {}
};

export const isNativeCalendarAvailable = (): boolean => getPlugin() !== null;

export const getNativeDailyReminderState = (): { hourUtc: number } | null => {
  const stored = loadStored();
  return stored ? { hourUtc: stored.hourUtc } : null;
};

export const addNativeDailyReminders = async (
  hourUtc: number
): Promise<NativeCalendarResult> => {
  const plugin = getPlugin();
  if (!plugin) return "failed";

  try {
    const permissions = await plugin.requestPermissions();
    if (!hasFullAccess(permissions)) return "denied";

    await clearReminderEvents(plugin);

    const now = new Date();
    const notesSuffix = `\n${getNotesMarker()}`;
    const results = await Promise.allSettled(
      DAILY_SCHEDULE.map(async (entry, weekday) => {
        const startDate = getNextOccurrenceMs(weekday, hourUtc, now);
        return plugin.createEvent({
          title: strings.DAILY_CALENDAR_EVENT_TITLE,
          notes:
            strings.DAILY_CALENDAR_EVENT_NOTES(
              strings.DAILY_SCHEDULE_WORD_LENGTH_TEXT(entry.wordLength),
              (entry.hardMode
                ? strings.DAILY_SCHEDULE_HARD_LABEL
                : strings.DAILY_SCHEDULE_NORMAL_LABEL
              ).toLowerCase()
            ) + notesSuffix,
          startDate,
          endDate: startDate + EVENT_DURATION_MS,
          firstReminderMinutes: 0,
          recurrence: { frequency: "weekly" },
        });
      })
    );

    const createdIds = results.flatMap((result) =>
      result.status === "fulfilled" && result.value.id ? [result.value.id] : []
    );

    if (results.some((result) => result.status === "rejected")) {
      await deleteEventsQuietly(plugin, createdIds);
      return "failed";
    }

    saveStored({
      hourUtc,
      offsetMinutes: now.getTimezoneOffset(),
      eventIds: createdIds,
    });
    return "ok";
  } catch {
    return "failed";
  }
};

export const removeNativeDailyReminders =
  async (): Promise<NativeCalendarResult> => {
    const plugin = getPlugin();
    if (!plugin) return "failed";

    try {
      const permissions = await plugin.requestPermissions();
      if (!hasFullAccess(permissions)) return "denied";
      await clearReminderEvents(plugin);
      clearStored();
      return "ok";
    } catch {
      return "failed";
    }
  };

export const resyncNativeDailyReminders = async (): Promise<void> => {
  const plugin = getPlugin();
  const stored = loadStored();
  if (!plugin || !stored) return;
  if (stored.offsetMinutes === new Date().getTimezoneOffset()) return;

  try {
    const permissions = await plugin.checkPermissions();
    if (!hasFullAccess(permissions)) return;
    await addNativeDailyReminders(stored.hourUtc);
  } catch {}
};

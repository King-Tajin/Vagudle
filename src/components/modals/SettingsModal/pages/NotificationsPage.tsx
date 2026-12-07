import { useEffect, useState } from "react";
import { SettingsToggle } from "../../SettingsToggle";
import { NotificationTimePicker } from "../NotificationTimePicker";
import {
  InactivityDaysInput,
  StreakResetHoursInput,
} from "../NumberStepperInput";
import {
  ENABLE_NOTIFICATION_SETTINGS,
  ENABLE_HAPTICS_SETTINGS,
} from "../../../../constants/settings";
import type { GameSettingsValues, GameSettingsHandlers } from "../index";
import strings from "../../../../constants/strings";
import {
  isNotificationPermissionGranted,
  requestNotificationPermissionFromSettings,
} from "../../../../lib/notifications";

export const NotificationsPage = ({
  settings,
  settingsHandlers,
}: {
  settings: GameSettingsValues;
  settingsHandlers: GameSettingsHandlers;
}) => {
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(
    null
  );

  const [permissionError, setPermissionError] = useState(false);

  const {
    setDailyStreakRemindersEnabled,
    setCustomReminderTimeEnabled,
    setInactivityReminderEnabled,
  } = settingsHandlers;

  useEffect(() => {
    let isMounted = true;

    const refreshPermission = async () => {
      const granted = await isNotificationPermissionGranted();
      if (!isMounted) return;
      setPermissionGranted(granted);
      if (granted) setPermissionError(false);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void refreshPermission();
    };

    const handleFocus = () => {
      void refreshPermission();
    };

    void refreshPermission();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      isMounted = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const createReminderHandler =
    (apply: (value: boolean) => void) => async (value: boolean) => {
      apply(false);
      if (!value) return;
      const granted = await requestNotificationPermissionFromSettings();
      setPermissionGranted(granted);
      setPermissionError(!granted);
      if (granted) apply(true);
    };

  const dailyStreakEnabled =
    permissionGranted === true && settings.dailyStreakRemindersEnabled;
  const customTimeEnabled =
    permissionGranted === true && settings.customReminderTimeEnabled;
  const inactivityEnabled =
    permissionGranted === true && settings.inactivityReminderEnabled;

  return (
    <div className="flex flex-col divide-y divide-obsidian-700">
      {ENABLE_NOTIFICATION_SETTINGS && (
        <>
          <SettingsToggle
            settingName={strings.SETTINGS_NOTIFICATIONS_DAILY_STREAK_LABEL}
            flag={dailyStreakEnabled}
            handleFlag={createReminderHandler(setDailyStreakRemindersEnabled)}
            description={
              strings.SETTINGS_NOTIFICATIONS_DAILY_STREAK_DESCRIPTION
            }
            dimLabelWhenOff
          >
            <StreakResetHoursInput
              value={settings.streakResetWarningHours}
              disabled={!dailyStreakEnabled}
              onChange={settingsHandlers.setStreakResetWarningHours}
            />
          </SettingsToggle>

          <SettingsToggle
            settingName={strings.SETTINGS_NOTIFICATIONS_CUSTOM_TIME_LABEL}
            flag={customTimeEnabled}
            handleFlag={createReminderHandler(setCustomReminderTimeEnabled)}
            description={strings.SETTINGS_NOTIFICATIONS_CUSTOM_TIME_DESCRIPTION}
            dimLabelWhenOff
          >
            <NotificationTimePicker
              hour={settings.customReminderHour}
              minute={settings.customReminderMinute}
              period={settings.customReminderPeriod}
              disabled={!customTimeEnabled}
              onHourChange={settingsHandlers.setCustomReminderHour}
              onMinuteChange={settingsHandlers.setCustomReminderMinute}
              onPeriodChange={settingsHandlers.setCustomReminderPeriod}
            />
          </SettingsToggle>

          <SettingsToggle
            settingName={strings.SETTINGS_NOTIFICATIONS_INACTIVITY_LABEL}
            flag={inactivityEnabled}
            handleFlag={createReminderHandler(setInactivityReminderEnabled)}
            description={strings.SETTINGS_NOTIFICATIONS_INACTIVITY_DESCRIPTION}
            dimLabelWhenOff
          >
            <InactivityDaysInput
              value={settings.inactivityReminderDays}
              disabled={!inactivityEnabled}
              onChange={settingsHandlers.setInactivityReminderDays}
            />
          </SettingsToggle>

          {permissionError && (
            <p
              role="alert"
              className="font-code text-xs py-3 leading-snug"
              style={{ color: "#ef4444" }}
            >
              {strings.SETTINGS_NOTIFICATIONS_PERMISSION_DENIED}
            </p>
          )}
        </>
      )}

      {ENABLE_HAPTICS_SETTINGS && (
        <SettingsToggle
          settingName={strings.SETTINGS_HAPTICS_LABEL}
          flag={settings.hapticsEnabled}
          handleFlag={settingsHandlers.setHapticsEnabled}
          description={strings.SETTINGS_HAPTICS_DESCRIPTION}
        />
      )}
    </div>
  );
};

import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import SnoozeCart, { type SnoozeCartItem, type SnoozeCartSettings } from '../modules/snoozecart-native';

export type Permissions = {
  accessibility: boolean;
  notifications: boolean;
};

/**
 * Everything the screen shows, read from the native side. The accessibility service writes items
 * while the app is in the background, so we re-read whenever the app comes back to the front,
 * and once a minute for the countdowns.
 */
export function useSnoozeCart() {
  const [items, setItems] = useState<SnoozeCartItem[]>(() => SnoozeCart.getItems());
  const [settings, setSettings] = useState<SnoozeCartSettings>(readSettings);
  const [permissions, setPermissions] = useState<Permissions>(readPermissions);
  const [now, setNow] = useState(() => Date.now());

  const refresh = useCallback(() => {
    setItems(SnoozeCart.getItems());
    setSettings(readSettings());
    setPermissions(readPermissions());
    setNow(Date.now());
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    const timer = setInterval(refresh, 60_000);
    return () => {
      subscription.remove();
      clearInterval(timer);
    };
  }, [refresh]);

  const saveSettings = useCallback((next: SnoozeCartSettings) => {
    SnoozeCart.saveSettings(next);
    setSettings(readSettings());
  }, []);

  return { items, settings, permissions, now, refresh, saveSettings };
}

function readPermissions(): Permissions {
  return {
    accessibility: SnoozeCart.isAccessibilityEnabled(),
    notifications: SnoozeCart.areNotificationsEnabled(),
  };
}

/**
 * Settings with every field filled in. An older APK (built before a field existed) leaves it out,
 * so a JS change never crashes on a missing list while the native side catches up.
 */
function readSettings(): SnoozeCartSettings {
  const raw: Partial<SnoozeCartSettings> = SnoozeCart.getSettings();
  return {
    hourlyRate: raw.hourlyRate ?? null,
    extraCheckoutLabels: raw.extraCheckoutLabels ?? [],
    ignoredPackages: raw.ignoredPackages ?? [],
    ignoredSites: raw.ignoredSites ?? [],
    paused: raw.paused ?? false,
  };
}

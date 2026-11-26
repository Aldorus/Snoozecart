import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import Piggy, { type PiggyItem, type PiggySettings } from '../modules/piggy-native';

export type Permissions = {
  accessibility: boolean;
  notifications: boolean;
};

/**
 * Everything the screen shows, read from the native side. The accessibility service writes items
 * while the app is in the background, so we re-read whenever the app comes back to the front,
 * and once a minute for the countdowns.
 */
export function usePiggy() {
  const [items, setItems] = useState<PiggyItem[]>(() => Piggy.getItems());
  const [settings, setSettings] = useState<PiggySettings>(() => Piggy.getSettings());
  const [permissions, setPermissions] = useState<Permissions>(readPermissions);
  const [now, setNow] = useState(() => Date.now());

  const refresh = useCallback(() => {
    setItems(Piggy.getItems());
    setSettings(Piggy.getSettings());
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

  const saveSettings = useCallback((next: PiggySettings) => {
    Piggy.saveSettings(next);
    setSettings(Piggy.getSettings());
  }, []);

  return { items, settings, permissions, now, refresh, saveSettings };
}

function readPermissions(): Permissions {
  return {
    accessibility: Piggy.isAccessibilityEnabled(),
    notifications: Piggy.areNotificationsEnabled(),
  };
}

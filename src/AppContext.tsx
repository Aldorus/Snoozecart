import { createContext, type ReactNode, useContext, useState } from 'react';

import { useSnoozeCart } from './useSnoozeCart';

type AppState = ReturnType<typeof useSnoozeCart> & {
  /** True at launch while Snoozecart is not turned on yet: the home screen sends you to the onboarding. */
  needsOnboarding: boolean;
  finishOnboarding: () => void;
  /** Dev mode: tap the version 7 times in the settings. Kept in memory only, off again after a restart. */
  devMode: boolean;
  setDevMode: (on: boolean) => void;
};

const AppContext = createContext<AppState | null>(null);

/** One shared copy of the native state for every screen, so a change in one is seen by the others. */
export function AppProvider({ children }: { children: ReactNode }) {
  const snoozecart = useSnoozeCart();
  const [needsOnboarding, setNeedsOnboarding] = useState(() => !snoozecart.permissions.accessibility);
  const [devMode, setDevMode] = useState(false);

  return (
    <AppContext.Provider
      value={{ ...snoozecart, needsOnboarding, finishOnboarding: () => setNeedsOnboarding(false), devMode, setDevMode }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside <AppProvider>');
  return value;
}

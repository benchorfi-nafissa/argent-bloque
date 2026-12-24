import { useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { loadSettings, saveSettings } from './settingsStorage';
import { appReducer, createInitialAppState } from './state';
import { resolveToday } from './today';
import { AppContext } from './useAppState';

export function AppProvider({
  children,
  today,
}: {
  children: ReactNode;
  today?: string;
}) {
  const resolved = useMemo(
    () =>
      today !== undefined ? { today, isSimulated: false } : resolveToday(),
    [today],
  );

  const [state, dispatch] = useReducer(appReducer, resolved.today, (date) =>
    createInitialAppState(date, loadSettings()),
  );

  useEffect(() => {
    saveSettings(state.settings);
  }, [state.settings]);

  return (
    <AppContext.Provider
      value={{ state, isSimulatedToday: resolved.isSimulated, dispatch }}
    >
      {children}
    </AppContext.Provider>
  );
}

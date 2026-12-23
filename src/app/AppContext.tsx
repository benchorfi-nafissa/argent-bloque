import { useReducer, type ReactNode } from 'react';
import { AppContext } from './useAppState';
import { appReducer, createInitialAppState } from './state';

function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function AppProvider({
  children,
  today = getTodayIso(),
}: {
  children: ReactNode;
  today?: string;
}) {
  const [state, dispatch] = useReducer(
    appReducer,
    today,
    createInitialAppState,
  );

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

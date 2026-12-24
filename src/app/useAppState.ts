import { createContext, useContext, type Dispatch } from 'react';
import type { AppState } from '../domain/types';
import type { AppAction } from './state';

export interface AppContextValue {
  state: AppState;
  isSimulatedToday: boolean;
  dispatch: Dispatch<AppAction>;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState doit être utilisé dans un AppProvider.');
  }
  return ctx;
}

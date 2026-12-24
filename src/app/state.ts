import type {
  AppState,
  ColumnMapping,
  Dataset,
  Parcel,
  RawTable,
  RowIssue,
  Settings,
} from '../domain/types';
import { DEFAULT_SETTINGS } from './settingsStorage';

export { DEFAULT_SETTINGS };

export type AppAction =
  | {
      type: 'ADD_DATASET';
      payload: {
        id: string;
        courier: string;
        sourceName: string;
        raw: RawTable;
      };
    }
  | {
      type: 'SET_COLUMN_MAPPING';
      payload: {
        id: string;
        columnMapping: ColumnMapping;
      };
    }
  | {
      type: 'FINALIZE_DATASET';
      payload: {
        id: string;
        parcels: Parcel[];
        issues: RowIssue[];
        ignoredCount: number;
      };
    }
  | { type: 'REMOVE_DATASET'; payload: { id: string } }
  | { type: 'SET_SETTINGS'; payload: Partial<Settings> }
  | {
      type: 'LOAD_DEMO';
      payload: { datasets: Dataset[]; today: string };
    }
  | { type: 'RESET_ALL'; payload?: { today?: string } };

export function createInitialAppState(
  today: string,
  initialSettings: Settings = DEFAULT_SETTINGS,
): AppState {
  return {
    settings: { ...initialSettings },
    today,
    datasets: [],
  };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_DATASET': {
      const nextDataset: Dataset = {
        id: action.payload.id,
        courier: action.payload.courier,
        sourceName: action.payload.sourceName,
        stage: 'imported',
        raw: action.payload.raw,
      };
      return {
        ...state,
        datasets: [...state.datasets, nextDataset],
      };
    }
    case 'SET_COLUMN_MAPPING': {
      return {
        ...state,
        datasets: state.datasets.map((dataset) =>
          dataset.id === action.payload.id
            ? {
                ...dataset,
                stage: 'columns_mapped',
                columnMapping: action.payload.columnMapping,
              }
            : dataset,
        ),
      };
    }
    case 'FINALIZE_DATASET': {
      return {
        ...state,
        datasets: state.datasets.map((dataset) =>
          dataset.id === action.payload.id
            ? {
                ...dataset,
                stage: 'ready',
                raw: undefined,
                parcels: action.payload.parcels,
                issues: action.payload.issues,
                ignoredCount: action.payload.ignoredCount,
              }
            : dataset,
        ),
      };
    }
    case 'REMOVE_DATASET': {
      return {
        ...state,
        datasets: state.datasets.filter(
          (dataset) => dataset.id !== action.payload.id,
        ),
      };
    }
    case 'SET_SETTINGS': {
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload,
        },
      };
    }
    case 'LOAD_DEMO': {
      return {
        ...state,
        today: action.payload.today,
        datasets: action.payload.datasets,
      };
    }
    case 'RESET_ALL': {
      return createInitialAppState(
        action.payload?.today ?? state.today,
        state.settings,
      );
    }
  }
}

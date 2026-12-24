import { describe, expect, it } from 'vitest';
import { appReducer, createInitialAppState } from './state';

describe('appReducer — cycle de vie d’un dataset', () => {
  it('FINALIZE_DATASET supprime raw (C4) et passe stage à ready', () => {
    let state = createInitialAppState('2026-12-15');

    state = appReducer(state, {
      type: 'ADD_DATASET',
      payload: {
        id: 'ds-1',
        courier: 'Yalidine',
        sourceName: '01.csv',
        raw: {
          headers: ['tracking', 'statut', 'montant'],
          rows: [['YAL-1', 'Livré', '2000']],
          sourceName: '01.csv',
        },
      },
    });
    expect(state.datasets[0]?.stage).toBe('imported');
    expect(state.datasets[0]?.raw).toBeDefined();

    state = appReducer(state, {
      type: 'SET_COLUMN_MAPPING',
      payload: {
        id: 'ds-1',
        columnMapping: { trackingId: 0, status: 1, codAmount: 2 },
      },
    });
    expect(state.datasets[0]?.stage).toBe('columns_mapped');

    state = appReducer(state, {
      type: 'FINALIZE_DATASET',
      payload: {
        id: 'ds-1',
        parcels: [
          {
            courier: 'Yalidine',
            trackingId: 'YAL-1',
            status: 'delivered',
            codAmount: 2000,
          },
        ],
        issues: [],
        ignoredCount: 0,
      },
    });

    expect(state.datasets[0]?.stage).toBe('ready');
    expect(state.datasets[0]?.raw).toBeUndefined();
    expect(state.datasets[0]?.parcels).toHaveLength(1);
  });

  it('REMOVE_DATASET retire un dataset ciblé et RESET_ALL vide tous les datasets et colis', () => {
    let state = createInitialAppState('2026-12-15');
    state = appReducer(state, {
      type: 'ADD_DATASET',
      payload: {
        id: 'ds-1',
        courier: 'Yalidine',
        sourceName: '01.csv',
        raw: { headers: ['a'], rows: [['1']], sourceName: '01.csv' },
      },
    });
    state = appReducer(state, {
      type: 'ADD_DATASET',
      payload: {
        id: 'ds-2',
        courier: 'Maystro',
        sourceName: '03.csv',
        raw: { headers: ['a'], rows: [['2']], sourceName: '03.csv' },
      },
    });

    state = appReducer(state, {
      type: 'REMOVE_DATASET',
      payload: { id: 'ds-1' },
    });
    expect(state.datasets.map((d) => d.id)).toEqual(['ds-2']);

    state = appReducer(state, { type: 'RESET_ALL' });
    expect(state.datasets).toEqual([]);
  });
});

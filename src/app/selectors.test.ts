import { describe, expect, it } from 'vitest';
import type { Dataset, Parcel } from '../domain/types';
import { loadFixtureJson } from '../test/fixtures';
import { selectDerived, selectParcels, selectSummary } from './selectors';
import { DEFAULT_SETTINGS } from './settingsStorage';

function makeReadyDataset(
  id: string,
  courier: string,
  parcels: Parcel[],
): Dataset {
  return {
    id,
    courier,
    sourceName: `${id}.csv`,
    stage: 'ready',
    parcels,
    issues: [],
    ignoredCount: 0,
  };
}

describe('T11 — fusion multi-fichiers (selectParcels)', () => {
  it('01, 02, 03 dans n’importe quel ordre donnent le résumé de 01_02_03_merge.summary.json', () => {
    const p01 = (
      loadFixtureJson(
        'test-data/normalized/01_yalidine_fictif.parcels.json',
      ) as {
        parcels: Parcel[];
      }
    ).parcels;
    const p02 = (
      loadFixtureJson(
        'test-data/normalized/02_zrexpress_fictif.parcels.json',
      ) as {
        parcels: Parcel[];
      }
    ).parcels;
    const p03 = (
      loadFixtureJson(
        'test-data/normalized/03_maystro_fictif.parcels.json',
      ) as {
        parcels: Parcel[];
      }
    ).parcels;
    const expected = loadFixtureJson(
      'test-data/expected/01_02_03_merge.summary.json',
    ) as { global: object; byCourier: object; anomalies: object };

    const ds1 = makeReadyDataset('ds-01', 'Yalidine', p01);
    const ds2 = makeReadyDataset('ds-02', 'ZR Express', p02);
    const ds3 = makeReadyDataset('ds-03', 'Maystro', p03);

    for (const order of [
      [ds3, ds1, ds2],
      [ds2, ds3, ds1],
    ]) {
      const { parcels, duplicateIssues, duplicateCount } = selectParcels(order);
      expect(duplicateCount).toBe(0);
      const derived = selectDerived(parcels, DEFAULT_SETTINGS, '2026-12-15');
      const summary = selectSummary(derived, duplicateIssues);
      expect(summary).toMatchObject({
        global: expected.global,
        byCourier: expected.byCourier,
        anomalies: expected.anomalies,
      });
    }
  });

  it('ré-importer 01 une seconde fois ignore 5 doublons et garde les totaux inchangés', () => {
    const p01 = (
      loadFixtureJson(
        'test-data/normalized/01_yalidine_fictif.parcels.json',
      ) as {
        parcels: Parcel[];
      }
    ).parcels;

    const ds1 = makeReadyDataset('ds-01-a', 'Yalidine', p01);
    const ds1Dup = makeReadyDataset('ds-01-b', 'Yalidine', p01);

    const single = selectParcels([ds1]);
    const merged = selectParcels([ds1, ds1Dup]);

    expect(merged.duplicateCount).toBe(5);
    expect(merged.parcels).toEqual(single.parcels);

    const singleSummary = selectSummary(
      selectDerived(single.parcels, DEFAULT_SETTINGS, '2026-12-15'),
      [],
    );
    const mergedSummary = selectSummary(
      selectDerived(merged.parcels, DEFAULT_SETTINGS, '2026-12-15'),
      merged.duplicateIssues,
    );
    expect(mergedSummary.global).toEqual(singleSummary.global);
    expect(mergedSummary.anomalies.DUPLICATE).toBe(5);
  });

  it('un même n° de suivi chez deux livreurs différents n’est pas un doublon', () => {
    const dsA = makeReadyDataset('ds-a', 'Yalidine', [
      {
        courier: 'Yalidine',
        trackingId: 'TRK-100',
        status: 'delivered',
        codAmount: 2000,
      },
    ]);
    const dsB = makeReadyDataset('ds-b', 'Maystro', [
      {
        courier: 'Maystro',
        trackingId: 'TRK-100',
        status: 'delivered',
        codAmount: 3000,
      },
    ]);

    const { parcels, duplicateCount } = selectParcels([dsA, dsB]);
    expect(duplicateCount).toBe(0);
    expect(parcels).toHaveLength(2);
  });
});

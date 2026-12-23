import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nullsToUndefined } from '../../test/fixtures';
import { deriveParcel } from './deriveParcel';
import { summarize } from './summarize';
import type { Parcel, Settings } from '../types';

const defaultSettings: Settings = {
  normalDelayDays: 7,
  feesDeducted: true,
  returnFeePct: 100,
  toleranceDa: 0,
};

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8')) as unknown;
}

describe('T03 — moteur de calcul', () => {
  it('M1 — résume les fichiers 01, 02 et 03 comme le fichier attendu', () => {
    const names = [
      '01_yalidine_fictif',
      '02_zrexpress_fictif',
      '03_maystro_fictif',
    ];
    const fixtures = names.map((name) => nullsToUndefined(
      readJson(`test-data/normalized/${name}.parcels.json`) as {
        parcels: Parcel[];
        issues: Parameters<typeof summarize>[1];
      },
    ));
    const parcels = fixtures.flatMap((fixture) => fixture.parcels);
    const issues = fixtures.flatMap((fixture) => fixture.issues ?? []);
    const derived = parcels.map((parcel) => deriveParcel(parcel, defaultSettings, '2026-12-15'));
    const expected = nullsToUndefined(
      readJson('test-data/expected/01_02_03_merge.summary.json') as {
        global: object;
        byCourier: object;
        anomalies: object;
      },
    );
    expect(summarize(derived, issues)).toMatchObject({
      global: expected.global,
      byCourier: expected.byCourier,
      anomalies: expected.anomalies,
    });
  });

  it('04 — dérive les colis comme le fichier attendu', () => {
    const fixture = nullsToUndefined(
      readJson('test-data/normalized/04_cas_limites_fictif.parcels.json') as {
        parcels: Parcel[];
        issues: Parameters<typeof summarize>[1];
      },
    );
    const expected = nullsToUndefined(
      readJson('test-data/expected/04_cas_limites.summary.json') as {
        parcels: Record<string, unknown>[];
        global: object;
        byCourier: object;
        anomalies: object;
      },
    );
    const derived = fixture.parcels.map((parcel) =>
      deriveParcel(parcel, defaultSettings, '2026-12-15'),
    );

    const projected = derived.map((parcel) =>
      Object.fromEntries(
        expected.parcels[0]
          ? Object.keys(expected.parcels[0]).map((key) => [key, (parcel as unknown as Record<string, unknown>)[key]])
          : [],
      ),
    );
    expect(projected).toEqual(expected.parcels);
    expect(summarize(derived, fixture.issues)).toMatchObject({
      global: expected.global,
      byCourier: expected.byCourier,
      anomalies: expected.anomalies,
    });
  });

  it('04 — respecte les trois variantes de réglages', () => {
    const fixture = nullsToUndefined(
      readJson('test-data/normalized/04_cas_limites_fictif.parcels.json') as {
        parcels: Parcel[];
        issues: Parameters<typeof summarize>[1];
      },
    );
    const variants = nullsToUndefined(
      readJson('test-data/expected/04_cas_limites.variants.json') as Record<
        string,
        { settings: Settings; today: string; global: object; byCourier: object; anomalies: object }
      >,
    );

    for (const variant of Object.values(variants)) {
      const derived = fixture.parcels.map((parcel) =>
        deriveParcel(parcel, variant.settings, variant.today),
      );
      expect(summarize(derived, fixture.issues)).toMatchObject({
        global: variant.global,
        byCourier: variant.byCourier,
        anomalies: variant.anomalies,
      });
    }
  });

  it.each(['05_windows1252_fictif', '06_collage_fictif', '07_export_fictif'])(
    '%s — résume comme le fichier attendu',
    (name) => {
      const fixture = nullsToUndefined(
        readJson(`test-data/normalized/${name}.parcels.json`) as {
          parcels: Parcel[];
          issues: Parameters<typeof summarize>[1];
        },
      );
      const expectedName = name === '05_windows1252_fictif'
        ? '05_windows1252'
        : name === '06_collage_fictif'
          ? '06_collage'
          : '07_export_xlsx';
      const expected = nullsToUndefined(
        readJson(`test-data/expected/${expectedName}.summary.json`) as {
          global: object;
          byCourier: object;
          anomalies: object;
        },
      );
      const derived = fixture.parcels.map((parcel) =>
        deriveParcel(parcel, defaultSettings, '2026-12-15'),
      );
      expect(summarize(derived, fixture.issues)).toMatchObject({
        global: expected.global,
        byCourier: expected.byCourier,
        anomalies: expected.anomalies,
      });
    },
  );
});

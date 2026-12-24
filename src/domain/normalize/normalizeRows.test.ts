import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildRawTableFromText, decodeBytes } from '../../import';
import { loadFixtureJson, resolveColumnMapping } from '../../test/fixtures';
import type { NormalizeResult, StatusMapping } from '../types';
import { normalizeRows } from './normalizeRows';

interface FixtureMappingFile {
  fixture: string;
  courier: string;
  headerRow: number;
  columns: Record<string, string>;
  statuses: StatusMapping;
}

function readFixtureRawTable(filename: string) {
  const bytes = readFileSync(`test-data/${filename}`);
  const { text } = decodeBytes(new Uint8Array(bytes));
  return buildRawTableFromText(text, filename).table;
}

describe('T07 — normalizeRows', () => {
  it.each([
    '01_yalidine_fictif',
    '02_zrexpress_fictif',
    '03_maystro_fictif',
    '04_cas_limites_fictif',
    '05_windows1252_fictif',
    '06_collage_fictif',
  ])('%s — produit exactement le fichier normalized/*.parcels.json', (name) => {
    const mapping = loadFixtureJson(
      `test-data/mappings/${name}.mapping.json`,
    ) as FixtureMappingFile;
    const expected = loadFixtureJson(
      `test-data/normalized/${name}.parcels.json`,
    ) as NormalizeResult & { courier: string };

    const raw = readFixtureRawTable(mapping.fixture);
    const columns = resolveColumnMapping(raw.headers, mapping.columns);

    const result = normalizeRows({
      raw,
      columns,
      statuses: mapping.statuses,
      courier: mapping.courier,
    });

    expect(result.parcels).toEqual(expected.parcels);
    expect(result.issues).toEqual(expected.issues);
    expect(result.ignoredCount).toBe(expected.ignoredCount);
  });

  it('03 — produit 3 colis, 0 anomalie et ignoredCount = 1 (ligne Total)', () => {
    const mapping = loadFixtureJson(
      'test-data/mappings/03_maystro_fictif.mapping.json',
    ) as FixtureMappingFile;
    const raw = readFixtureRawTable(mapping.fixture);
    const columns = resolveColumnMapping(raw.headers, mapping.columns);

    const result = normalizeRows({
      raw,
      columns,
      statuses: mapping.statuses,
      courier: mapping.courier,
    });

    expect(result.parcels).toHaveLength(3);
    expect(result.issues).toEqual([]);
    expect(result.ignoredCount).toBe(1);
  });

  it('04 — détecte DUPLICATE (ligne 11), MISSING_TRACKING (ligne 12), UNPARSEABLE_VALUE (ligne 15, codAmount) et ignoredCount = 1', () => {
    const mapping = loadFixtureJson(
      'test-data/mappings/04_cas_limites_fictif.mapping.json',
    ) as FixtureMappingFile;
    const raw = readFixtureRawTable(mapping.fixture);
    const columns = resolveColumnMapping(raw.headers, mapping.columns);

    const result = normalizeRows({
      raw,
      columns,
      statuses: mapping.statuses,
      courier: mapping.courier,
    });

    expect(result.issues).toEqual([
      { code: 'DUPLICATE', rowNumber: 11 },
      { code: 'MISSING_TRACKING', rowNumber: 12 },
      { code: 'UNPARSEABLE_VALUE', rowNumber: 15, field: 'codAmount' },
    ]);
    expect(result.ignoredCount).toBe(1);
  });

  it('ne modifie pas le RawTable passé en entrée (Object.freeze)', () => {
    const raw = Object.freeze({
      headers: Object.freeze(['suivi', 'statut', 'montant']),
      rows: Object.freeze([
        Object.freeze(['TRK-1', 'Livré', '2000']),
        Object.freeze(['', '', '']),
        Object.freeze(['TRK-1', 'Livré', '2000']),
      ]),
      sourceName: 'test.csv',
    });

    const result = normalizeRows({
      raw: raw as unknown as Parameters<typeof normalizeRows>[0]['raw'],
      columns: { trackingId: 0, status: 1, codAmount: 2 },
      statuses: { livré: 'delivered' },
      courier: 'Test',
    });

    expect(result.parcels).toHaveLength(1);
    expect(result.issues).toEqual([{ code: 'DUPLICATE', rowNumber: 3 }]);
  });

  it('01 — ne conserve aucun champ personnel dans les colis produits (C5)', () => {
    const mapping = loadFixtureJson(
      'test-data/mappings/01_yalidine_fictif.mapping.json',
    ) as FixtureMappingFile;
    const raw = readFixtureRawTable(mapping.fixture);
    const columns = resolveColumnMapping(raw.headers, mapping.columns);

    const result = normalizeRows({
      raw,
      columns,
      statuses: mapping.statuses,
      courier: mapping.courier,
    });

    for (const parcel of result.parcels) {
      const keys = Object.keys(parcel);
      expect(keys).not.toContain('client');
      expect(keys).not.toContain('telephone');
      expect(keys).not.toContain('wilaya');
      expect(JSON.stringify(parcel)).not.toContain('Client Test');
    }
  });
});

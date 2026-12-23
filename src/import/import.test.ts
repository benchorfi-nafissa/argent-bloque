import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ImportError,
  buildRawTableFromText,
  detectDelimiter,
  detectHeaderRow,
  importCsvFile,
  readTextFile,
} from './index';

interface MappingExpected {
  fixture: string;
  expected: {
    sourceKind: 'csv' | 'paste';
    delimiter: string;
    encoding: 'utf-8' | 'windows-1252';
    bom: boolean;
    headerRow: number;
    headers: string[];
    rowCount: number;
  };
}

function loadMapping(name: string): MappingExpected {
  const raw = readFileSync(`test-data/mappings/${name}.mapping.json`, 'utf8');
  return JSON.parse(raw) as MappingExpected;
}

function loadFixtureFile(filename: string): File {
  const bytes = readFileSync(`test-data/${filename}`);
  return new File([bytes], filename, { type: 'text/csv' });
}

describe('T04 — lecture CSV et collage', () => {
  it.each([
    '01_yalidine_fictif',
    '02_zrexpress_fictif',
    '03_maystro_fictif',
    '05_windows1252_fictif',
  ])('%s — correspond au bloc expected du mapping', async (name) => {
    const mapping = loadMapping(name);
    const file = loadFixtureFile(mapping.fixture);
    const result = await importCsvFile(file);

    expect(result.delimiter).toBe(mapping.expected.delimiter);
    expect(result.encoding).toBe(mapping.expected.encoding);
    expect(result.bom).toBe(mapping.expected.bom);
    expect(result.headerRow).toBe(mapping.expected.headerRow);
    expect(result.table.sourceName).toBe(mapping.fixture);
    expect(result.table.headers).toEqual(mapping.expected.headers);
    expect(result.table.rows).toHaveLength(mapping.expected.rowCount);
  });

  it('02 — détecte le point-virgule malgré les virgules décimales', () => {
    const text = readFileSync('test-data/02_zrexpress_fictif.csv', 'utf8');
    expect(detectDelimiter(text)).toBe(';');
  });

  it('03 — retire le BOM, ignore le préambule et garde "3,500" en une seule cellule', async () => {
    const file = loadFixtureFile('03_maystro_fictif.csv');
    const result = await importCsvFile(file);

    expect(result.bom).toBe(true);
    expect(result.headerRow).toBe(3);
    expect(result.table.headers[0]).toBe('Réf');
    expect(result.table.rows[0]?.[4]).toBe('3,500');
    expect(result.table.rows[0]?.[9]).toBe('2,950');
  });

  it('05 — décode Windows-1252 sans corruption des accents', async () => {
    const file = loadFixtureFile('05_windows1252_fictif.csv');
    const result = await importCsvFile(file);

    expect(result.encoding).toBe('windows-1252');
    const statuses = result.table.rows.map((row) => row[1]);
    expect(statuses).toEqual(['Livré', 'Retourné', 'Livré à domicile']);
    expect(JSON.stringify(result.table)).not.toContain('Ã©');
  });

  it('06 — lit le collage tabulé comme les autres fixtures', () => {
    const mapping = loadMapping('06_collage_fictif');
    const text = readFileSync(`test-data/${mapping.fixture}`, 'utf8');
    const result = buildRawTableFromText(text, 'collage');

    expect(result.delimiter).toBe(mapping.expected.delimiter);
    expect(result.headerRow).toBe(mapping.expected.headerRow);
    expect(result.table.sourceName).toBe('collage');
    expect(result.table.headers).toEqual(mapping.expected.headers);
    expect(result.table.rows).toHaveLength(mapping.expected.rowCount);
  });

  it('08 — lit 5 000 lignes en moins d’une seconde', async () => {
    const file = loadFixtureFile('08_gros_fichier_5000_fictif.csv');
    const start = performance.now();
    const result = await importCsvFile(file);
    const elapsedMs = performance.now() - start;

    expect(result.table.rows).toHaveLength(5000);
    expect(elapsedMs).toBeLessThan(1000);
  });

  it('permet de forcer le numéro de ligne d’en-tête et rejette un numéro invalide', async () => {
    const file = loadFixtureFile('03_maystro_fictif.csv');
    const forced = await importCsvFile(file, { headerRow: 1 });
    expect(forced.headerRow).toBe(1);
    expect(forced.table.headers).toEqual(['Rapport vendeur (fictif)']);

    await expect(importCsvFile(file, { headerRow: 99 })).rejects.toMatchObject({
      name: 'ImportError',
      code: 'INVALID_HEADER_ROW',
    });
  });

  it('lève une erreur typée sur un fichier vide ou sans en-tête exploitable', async () => {
    const emptyFile = new File([], 'vide.csv', { type: 'text/csv' });
    await expect(readTextFile(emptyFile)).rejects.toThrow(ImportError);
    await expect(importCsvFile(emptyFile)).rejects.toMatchObject({
      code: 'EMPTY_FILE',
    });

    const whitespaceFile = new File(['   \n\n  '], 'espaces.csv', {
      type: 'text/csv',
    });
    await expect(importCsvFile(whitespaceFile)).rejects.toMatchObject({
      code: 'EMPTY_FILE',
    });

    expect(() =>
      detectHeaderRow([
        ['100', '200', '300'],
        ['A', 'B'],
      ]),
    ).toThrowError(ImportError);

    expect(() =>
      buildRawTableFromText('100,200,300\n400,500,600', 'nombres.csv'),
    ).toThrowError(
      expect.objectContaining({
        name: 'ImportError',
        code: 'NO_HEADER_ROW',
      }),
    );
  });
});

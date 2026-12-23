import Papa from 'papaparse';
import { ImportError } from './errors';
import type { CsvDelimiter, ParseTextResult } from './types';

const CANDIDATE_DELIMITERS: readonly CsvDelimiter[] = ['\t', ';', ','];
const SAMPLE_LINE_LIMIT = 25;

function scoreDelimiter(sample: string, delimiter: CsvDelimiter): number {
  const parsed = Papa.parse<string[]>(sample, {
    delimiter,
    skipEmptyLines: 'greedy',
  });

  const counts = new Map<number, number>();
  for (const row of parsed.data) {
    if (row.length > 1) {
      counts.set(row.length, (counts.get(row.length) ?? 0) + 1);
    }
  }

  let bestScore = 0;
  for (const [colCount, rowFreq] of counts.entries()) {
    const score = rowFreq * 1000 + colCount;
    if (score > bestScore) {
      bestScore = score;
    }
  }
  return bestScore;
}

/**
 * Détecte le séparateur le plus cohérent parmi tabulation, point-virgule et virgule.
 */
export function detectDelimiter(text: string): CsvDelimiter {
  const sample = text
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0)
    .slice(0, SAMPLE_LINE_LIMIT)
    .join('\n');

  let bestDelimiter: CsvDelimiter = ',';
  let bestScore = 0;

  for (const delimiter of CANDIDATE_DELIMITERS) {
    const score = scoreDelimiter(sample, delimiter);
    if (score > bestScore) {
      bestScore = score;
      bestDelimiter = delimiter;
    }
  }

  return bestDelimiter;
}

/**
 * Parse un texte CSV ou collé en tableau de cellules nettoyées sans lignes vides.
 */
export function parseText(text: string): ParseTextResult {
  if (text.trim().length === 0) {
    throw new ImportError('EMPTY_FILE', 'Le texte à importer est vide.');
  }

  const delimiter = detectDelimiter(text);
  const parsed = Papa.parse<string[]>(text, {
    delimiter,
    skipEmptyLines: false,
  });

  const rows = parsed.data
    .map((row) => row.map((cell) => cell.trim()))
    .filter((row) => row.some((cell) => cell.length > 0));

  if (rows.length === 0) {
    throw new ImportError('EMPTY_FILE', 'Aucune ligne exploitable trouvée.');
  }

  return { rows, delimiter };
}

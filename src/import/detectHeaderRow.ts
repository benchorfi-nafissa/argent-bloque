import { ImportError } from './errors';

const MIN_HEADER_CELLS = 3;

function isNumericCell(value: string): boolean {
  const compact = value.replace(/\s+/g, '');
  return /^[+-]?\d+(?:[.,]\d+)?$/.test(compact);
}

/**
 * Propose le numéro (1-indexé parmi les lignes non vides) de la ligne d'en-tête.
 */
export function detectHeaderRow(rows: string[][]): number {
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index] ?? [];
    const nonEmpty = row.filter((cell) => cell.length > 0);
    if (nonEmpty.length < MIN_HEADER_CELLS) {
      continue;
    }

    const nonNumericCount = nonEmpty.filter(
      (cell) => !isNumericCell(cell),
    ).length;
    if (nonNumericCount > nonEmpty.length / 2) {
      return index + 1;
    }
  }

  throw new ImportError(
    'NO_HEADER_ROW',
    "Aucune ligne d'en-tête exploitable n'a été détectée.",
  );
}

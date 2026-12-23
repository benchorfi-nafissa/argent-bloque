import { detectHeaderRow } from './detectHeaderRow';
import { ImportError } from './errors';
import { parseText } from './parseText';
import { readTextFile } from './readFile';
import type {
  BuildRawTableOptions,
  BuildRawTableResult,
  ImportCsvResult,
} from './types';

/**
 * Construit un RawTable à partir d'un texte brut (CSV ou collage).
 */
export function buildRawTableFromText(
  text: string,
  sourceName: string,
  options?: BuildRawTableOptions,
): BuildRawTableResult {
  const { rows, delimiter } = parseText(text);
  const headerRow = options?.headerRow ?? detectHeaderRow(rows);

  if (
    !Number.isInteger(headerRow) ||
    headerRow < 1 ||
    headerRow > rows.length
  ) {
    throw new ImportError(
      'INVALID_HEADER_ROW',
      `Numéro de ligne d'en-tête invalide : ${headerRow}.`,
    );
  }

  const headers = rows[headerRow - 1] ?? [];
  const dataRows = rows.slice(headerRow);

  return {
    table: {
      headers,
      rows: dataRows,
      sourceName,
    },
    headerRow,
    delimiter,
  };
}

/**
 * Lit un fichier CSV, détecte son encodage/séparateur/en-tête et construit le RawTable.
 */
export async function importCsvFile(
  file: File,
  options?: BuildRawTableOptions,
): Promise<ImportCsvResult> {
  const { text, encoding, bom } = await readTextFile(file);
  const result = buildRawTableFromText(text, file.name, options);

  return {
    ...result,
    encoding,
    bom,
  };
}

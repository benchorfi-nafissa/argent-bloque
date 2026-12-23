import type { ColumnMapping } from '../domain/types';
import {
  COLUMN_SYNONYMS,
  MAPPING_FIELDS,
  normalizeHeader,
  type MappingField,
} from './synonyms';

const SYNONYM_SETS: Record<MappingField, Set<string>> = {
  trackingId: new Set(COLUMN_SYNONYMS.trackingId),
  status: new Set(COLUMN_SYNONYMS.status),
  codAmount: new Set(COLUMN_SYNONYMS.codAmount),
  deliveryFee: new Set(COLUMN_SYNONYMS.deliveryFee),
  deliveredAt: new Set(COLUMN_SYNONYMS.deliveredAt),
  payoutDate: new Set(COLUMN_SYNONYMS.payoutDate),
  payoutAmount: new Set(COLUMN_SYNONYMS.payoutAmount),
};

/**
 * Devine l'association des colonnes à partir des en-têtes.
 * Une colonne ne sert qu'à un champ ; si deux colonnes sont candidates,
 * rien n'est proposé plutôt que de se tromper.
 */
export function suggestColumns(headers: string[]): Partial<ColumnMapping> {
  const normalizedHeaders = headers.map((header) => normalizeHeader(header));
  const fieldCandidates = new Map<MappingField, number[]>();

  for (const field of MAPPING_FIELDS) {
    const synonyms = SYNONYM_SETS[field];
    const matches: number[] = [];

    for (let index = 0; index < normalizedHeaders.length; index += 1) {
      const normalized = normalizedHeaders[index];
      if (normalized && synonyms.has(normalized)) {
        matches.push(index);
      }
    }

    if (matches.length === 1) {
      fieldCandidates.set(field, matches);
    }
  }

  const columnClaimCounts = new Map<number, number>();
  for (const matches of fieldCandidates.values()) {
    const colIndex = matches[0];
    if (colIndex !== undefined) {
      columnClaimCounts.set(
        colIndex,
        (columnClaimCounts.get(colIndex) ?? 0) + 1,
      );
    }
  }

  const result: Partial<ColumnMapping> = {};
  for (const [field, matches] of fieldCandidates.entries()) {
    const colIndex = matches[0];
    if (colIndex !== undefined && columnClaimCounts.get(colIndex) === 1) {
      result[field] = colIndex;
    }
  }

  return result;
}

import { parseAmount } from '../../domain/parse/amount';
import { parseDate } from '../../domain/parse/date';
import type { ColumnMapping } from '../../domain/types';
import type { MappingField } from '../../mapping';

export type FieldValueKind = 'text' | 'amount' | 'date';

export interface ColumnFieldConfig {
  key: MappingField;
  label: string;
  example: string;
  required: boolean;
  kind: FieldValueKind;
}

export const COLUMN_FIELDS: readonly ColumnFieldConfig[] = [
  {
    key: 'trackingId',
    label: 'N° de suivi',
    example: 'tracking, Réf, N° suivi',
    required: true,
    kind: 'text',
  },
  {
    key: 'status',
    label: 'Statut',
    example: 'statut, Status',
    required: true,
    kind: 'text',
  },
  {
    key: 'codAmount',
    label: 'Montant à encaisser (COD)',
    example: 'montant, COD, Montant colis',
    required: true,
    kind: 'amount',
  },
  {
    key: 'deliveryFee',
    label: 'Frais de livraison',
    example: 'frais, Delivery fee, frais_livraison',
    required: false,
    kind: 'amount',
  },
  {
    key: 'deliveredAt',
    label: 'Date de livraison',
    example: 'date_livraison, Livré le, Delivered on',
    required: false,
    kind: 'date',
  },
  {
    key: 'payoutDate',
    label: 'Date de reversement',
    example: 'Payé le, Paid on, date_paiement',
    required: false,
    kind: 'date',
  },
  {
    key: 'payoutAmount',
    label: 'Montant reversé',
    example: 'Montant payé, Paid amount, montant_verse',
    required: false,
    kind: 'amount',
  },
] as const;

export interface PreviewSample {
  raw: string;
  parsed?: string;
  unparseable: boolean;
}

export interface ColumnPreviewSummary {
  samples: PreviewSample[];
  unparseableCount: number;
}

function formatParsedValue(
  raw: string,
  kind: FieldValueKind,
): string | undefined {
  if (kind === 'amount') {
    const parsed = parseAmount(raw);
    return parsed !== undefined ? `${parsed} DA` : undefined;
  }
  if (kind === 'date') {
    return parseDate(raw);
  }
  return raw;
}

export function buildColumnPreview(
  rows: string[][],
  colIndex: number | undefined,
  kind: FieldValueKind,
): ColumnPreviewSummary {
  if (colIndex === undefined) {
    return { samples: [], unparseableCount: 0 };
  }

  const samples: PreviewSample[] = [];
  let unparseableCount = 0;

  for (const row of rows) {
    const raw = (row[colIndex] ?? '').trim();
    if (raw === '') continue;

    let unparseable = false;
    let parsed: string | undefined;

    if (kind === 'amount' || kind === 'date') {
      parsed = formatParsedValue(raw, kind);
      unparseable = parsed === undefined;
      if (unparseable) {
        unparseableCount += 1;
      }
    }

    if (samples.length < 3) {
      samples.push({ raw, parsed, unparseable });
    }
  }

  return { samples, unparseableCount };
}

export function hasDuplicateColumns(mapping: Partial<ColumnMapping>): boolean {
  const used = new Set<number>();
  for (const value of Object.values(mapping)) {
    if (value === undefined) continue;
    if (used.has(value)) return true;
    used.add(value);
  }
  return false;
}

export function isValidColumnMapping(
  mapping: Partial<ColumnMapping>,
): mapping is ColumnMapping {
  return (
    mapping.trackingId !== undefined &&
    mapping.status !== undefined &&
    mapping.codAmount !== undefined
  );
}

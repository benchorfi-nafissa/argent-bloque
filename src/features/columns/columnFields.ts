import { parseAmount } from '../../domain/parse/amount';
import { parseDate } from '../../domain/parse/date';
import type { ColumnMapping } from '../../domain/types';
import fr from '../../i18n/fr';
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
    label: fr.columns.fields.trackingId.label,
    example: fr.columns.fields.trackingId.example,
    required: true,
    kind: 'text',
  },
  {
    key: 'status',
    label: fr.columns.fields.status.label,
    example: fr.columns.fields.status.example,
    required: true,
    kind: 'text',
  },
  {
    key: 'codAmount',
    label: fr.columns.fields.codAmount.label,
    example: fr.columns.fields.codAmount.example,
    required: true,
    kind: 'amount',
  },
  {
    key: 'deliveryFee',
    label: fr.columns.fields.deliveryFee.label,
    example: fr.columns.fields.deliveryFee.example,
    required: false,
    kind: 'amount',
  },
  {
    key: 'deliveredAt',
    label: fr.columns.fields.deliveredAt.label,
    example: fr.columns.fields.deliveredAt.example,
    required: false,
    kind: 'date',
  },
  {
    key: 'payoutDate',
    label: fr.columns.fields.payoutDate.label,
    example: fr.columns.fields.payoutDate.example,
    required: false,
    kind: 'date',
  },
  {
    key: 'payoutAmount',
    label: fr.columns.fields.payoutAmount.label,
    example: fr.columns.fields.payoutAmount.example,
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

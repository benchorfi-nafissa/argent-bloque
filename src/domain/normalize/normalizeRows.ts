import { parseAmount } from '../parse/amount';
import { parseDate } from '../parse/date';
import type {
  ColumnMapping,
  NormalizeResult,
  Parcel,
  RawTable,
  RowIssue,
  StatusMapping,
} from '../types';

export interface NormalizeRowsInput {
  raw: RawTable;
  columns: ColumnMapping;
  statuses: StatusMapping;
  courier: string;
}

/**
 * Normalise une clé de statut brut : trim, minuscules, espaces multiples réduits.
 */
export function normalizeStatusKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function isEmptyRow(row: readonly string[]): boolean {
  return row.every((cell) => cell.trim() === '');
}

function getCell(row: readonly string[], index: number | undefined): string {
  if (index === undefined) return '';
  return (row[index] ?? '').trim();
}

function parseAmountField(
  rawValue: string,
  field: 'codAmount' | 'deliveryFee' | 'payoutAmount',
  rowNumber: number,
  issues: RowIssue[],
): number | undefined {
  if (rawValue === '') return undefined;
  const parsed = parseAmount(rawValue);
  if (parsed === undefined) {
    issues.push({ code: 'UNPARSEABLE_VALUE', rowNumber, field });
  }
  return parsed;
}

function parseDateField(
  rawValue: string,
  field: 'deliveredAt' | 'payoutDate',
  rowNumber: number,
  issues: RowIssue[],
): string | undefined {
  if (rawValue === '') return undefined;
  const parsed = parseDate(rawValue);
  if (parsed === undefined) {
    issues.push({ code: 'UNPARSEABLE_VALUE', rowNumber, field });
  }
  return parsed;
}

/**
 * Transforme un tableau brut en colis normalisés selon la règle R1.
 */
export function normalizeRows({
  raw,
  columns,
  statuses,
  courier,
}: NormalizeRowsInput): NormalizeResult {
  const parcels: Parcel[] = [];
  const issues: RowIssue[] = [];
  let ignoredCount = 0;
  const seenTrackingIds = new Set<string>();

  for (let index = 0; index < raw.rows.length; index += 1) {
    const row = raw.rows[index];
    if (!row || isEmptyRow(row)) {
      continue;
    }

    const rowNumber = index + 1;

    const trackingId = getCell(row, columns.trackingId);
    if (trackingId === '') {
      issues.push({ code: 'MISSING_TRACKING', rowNumber });
      continue;
    }

    const statusKey = normalizeStatusKey(getCell(row, columns.status));
    const canonicalStatus = statusKey === '' ? undefined : statuses[statusKey];
    if (!canonicalStatus || canonicalStatus === 'ignored') {
      ignoredCount += 1;
      continue;
    }

    if (seenTrackingIds.has(trackingId)) {
      issues.push({ code: 'DUPLICATE', rowNumber });
      continue;
    }
    seenTrackingIds.add(trackingId);

    const parcel: Parcel = {
      courier,
      trackingId,
      status: canonicalStatus,
      codAmount: parseAmountField(
        getCell(row, columns.codAmount),
        'codAmount',
        rowNumber,
        issues,
      ),
      deliveryFee: parseAmountField(
        getCell(row, columns.deliveryFee),
        'deliveryFee',
        rowNumber,
        issues,
      ),
      deliveredAt: parseDateField(
        getCell(row, columns.deliveredAt),
        'deliveredAt',
        rowNumber,
        issues,
      ),
      payoutDate: parseDateField(
        getCell(row, columns.payoutDate),
        'payoutDate',
        rowNumber,
        issues,
      ),
      payoutAmount: parseAmountField(
        getCell(row, columns.payoutAmount),
        'payoutAmount',
        rowNumber,
        issues,
      ),
    };

    parcels.push(parcel);
  }

  return { parcels, issues, ignoredCount };
}

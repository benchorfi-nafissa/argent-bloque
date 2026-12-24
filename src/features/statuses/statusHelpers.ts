import { normalizeStatusKey } from '../../domain/normalize/normalizeRows';
import type {
  CanonicalStatus,
  RowIssue,
  StatusMapping,
} from '../../domain/types';
import fr from '../../i18n/fr';

export interface StatusEntry {
  key: string;
  label: string;
  count: number;
}

export const STATUS_OPTIONS: readonly {
  value: CanonicalStatus;
  label: string;
}[] = [
  { value: 'delivered', label: fr.statuses.options.delivered },
  { value: 'returned', label: fr.statuses.options.returned },
  { value: 'in_progress', label: fr.statuses.options.in_progress },
  { value: 'ignored', label: fr.statuses.options.ignored },
] as const;

export function extractDistinctStatuses(
  rows: readonly string[][],
  statusColIndex: number,
): StatusEntry[] {
  const byKey = new Map<string, StatusEntry>();

  for (const row of rows) {
    const raw = (row[statusColIndex] ?? '').trim();
    if (raw === '') continue;

    const key = normalizeStatusKey(raw);
    const existing = byKey.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      byKey.set(key, { key, label: raw, count: 1 });
    }
  }

  return [...byKey.values()];
}

export function allStatusesMapped(
  entries: readonly StatusEntry[],
  statuses: StatusMapping,
): boolean {
  return entries.every((entry) => statuses[entry.key] !== undefined);
}

export function formatRowIssue(issue: RowIssue): string {
  const base = fr.statuses.issueLabels[issue.code];
  const detail = issue.field
    ? ` (${fr.statuses.fieldLabels[issue.field]})`
    : '';
  return `${fr.statuses.issueLinePrefix(issue.rowNumber)} : ${base}${detail}`;
}

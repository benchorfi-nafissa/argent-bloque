import { readFileSync } from 'node:fs';
import type { ColumnMapping } from '../domain/types';

export function nullsToUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => nullsToUndefined(item)) as T;
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, nullsToUndefined(item)]),
    ) as T;
  }
  return (value === null ? undefined : value) as T;
}

export function loadFixtureJson(path: string): unknown {
  return nullsToUndefined(JSON.parse(readFileSync(path, 'utf8')) as unknown);
}

/**
 * Convertit un mapping de noms d'en-têtes (mappings/*.json) en indices de colonnes.
 */
export function resolveColumnMapping(
  headers: string[],
  columns: Record<string, string | undefined>,
): ColumnMapping {
  const indexOf = (name: string | undefined): number | undefined => {
    if (!name) return undefined;
    const idx = headers.indexOf(name);
    return idx >= 0 ? idx : undefined;
  };

  return {
    trackingId: indexOf(columns.trackingId) ?? -1,
    status: indexOf(columns.status) ?? -1,
    codAmount: indexOf(columns.codAmount) ?? -1,
    deliveryFee: indexOf(columns.deliveryFee),
    deliveredAt: indexOf(columns.deliveredAt),
    payoutDate: indexOf(columns.payoutDate),
    payoutAmount: indexOf(columns.payoutAmount),
  };
}

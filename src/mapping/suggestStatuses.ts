import { normalizeStatusKey } from '../domain/normalize/normalizeRows';
import type { CanonicalStatus, StatusMapping } from '../domain/types';
import {
  STATUS_NEGATIONS,
  STATUS_PHRASE_SYNONYMS,
  STATUS_WORD_SYNONYMS,
} from './statusSynonyms';

const CANONICAL_STATUSES: readonly CanonicalStatus[] = [
  'delivered',
  'returned',
  'in_progress',
  'ignored',
];

const NEGATION_SET = new Set(STATUS_NEGATIONS);

function tokenizeWithoutAccents(value: string): string[] {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function suggestSingleStatus(rawValue: string): CanonicalStatus | undefined {
  const tokens = tokenizeWithoutAccents(rawValue);
  if (tokens.length === 0) return undefined;

  if (tokens.some((token) => NEGATION_SET.has(token))) {
    return undefined;
  }

  const tokenSet = new Set(tokens);
  const normalizedPhrase = tokens.join(' ');
  const matchedCategories = new Set<CanonicalStatus>();

  for (const status of CANONICAL_STATUSES) {
    const words = STATUS_WORD_SYNONYMS[status];
    if (words.some((word) => tokenSet.has(word))) {
      matchedCategories.add(status);
      continue;
    }

    const phrases = STATUS_PHRASE_SYNONYMS[status];
    if (
      phrases.some((phrase) =>
        new RegExp(`(?:^|\\s)${phrase}(?:\\s|$)`).test(normalizedPhrase),
      )
    ) {
      matchedCategories.add(status);
    }
  }

  if (matchedCategories.size !== 1) {
    return undefined;
  }

  return [...matchedCategories][0];
}

/**
 * Propose une association sûre pour les valeurs de statuts rencontrées.
 * Clé = valeur normalisée (trim, minuscules, espaces réduits).
 */
export function suggestStatuses(values: string[]): StatusMapping {
  const result: StatusMapping = {};

  for (const value of values) {
    const key = normalizeStatusKey(value);
    if (key === '' || key in result) continue;

    const suggested = suggestSingleStatus(value);
    if (suggested !== undefined) {
      result[key] = suggested;
    }
  }

  return result;
}

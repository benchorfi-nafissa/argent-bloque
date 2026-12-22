import { describe, it, expect } from 'vitest';
import { parseDate, daysBetween } from './date';

describe('parseDate', () => {
  const cases: [unknown, string | undefined][] = [
    ["2026-12-15", "2026-12-15"],
    ["2026-12-15T10:30:00", "2026-12-15"],
    ["15/12/2026", "2026-12-15"],
    ["15-12-2026 14:30", "2026-12-15"],
    ["15.12.2026", "2026-12-15"],
    ["5/1/2027", "2027-01-05"],
    ["05/01/27", "2027-01-05"],
    ["29/02/2028", "2028-02-29"],
    ["29/02/2027", undefined],
    ["31/02/2026", undefined],
    ["2026-13-01", undefined],
    ["", undefined],
    [null, undefined],
    ["hier", undefined],
    [46371, "2026-12-15"],
    [12, undefined],
  ];

  cases.forEach(([input, expected]) => {
    it(`devrait transformer ${JSON.stringify(input)} en ${expected}`, () => {
      expect(parseDate(input)).toBe(expected);
    });
  });
});

describe('daysBetween', () => {
  it('calcule correctement les jours entre deux dates', () => {
    expect(daysBetween('2026-12-08', '2026-12-15')).toBe(7);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2); // Année bissextile
  });

  it('ne dépend pas du fuseau horaire', () => {
    // En utilisant Date.UTC dans l'implémentation, ça devrait être bon
    expect(daysBetween('2026-01-01', '2026-01-02')).toBe(1);
  });
});

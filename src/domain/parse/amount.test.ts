import { describe, it, expect } from 'vitest';
import { parseAmount } from './amount';

describe('parseAmount', () => {
  const cases: [unknown, number | undefined][] = [
    ["6500", 6500],
    ["6 500", 6500],
    ["6\u00A0500", 6500], // Espace insécable
    ["6500 DA", 6500],
    ["6 500,00 DA", 6500],
    ["6.500,00", 6500],
    ["6,500.00", 6500],
    ["6,500", 6500],
    ["6.500", 6500],
    ["0,500", 0.5],
    ["6500,5", 6500.5],
    ["6500.50", 6500.5],
    // Attends, la règle 7 dit : "un seul séparateur, présent une fois : milliers si exactement 3 chiffres suivent, 1 à 3 chiffres précèdent et la partie avant n’est pas 0 ; sinon décimal."
    // Donc "6500,500" -> milliers? Non, car 4 chiffres précèdent (6500). Donc décimal?
    // Reprenons le tableau du ticket : "6500,500" -> 6500.5
    ["6500,500", 6500.5],
    ["1.234.567", 1234567],
    ["-1 500", -1500],
    ["(1 500)", -1500],
    ["12,5,3", undefined],
    ["12x00", undefined],
    ["", undefined],
    ["   ", undefined],
    [null, undefined],
    [undefined, undefined],
    [6500, 6500],
    [NaN, undefined],
  ];

  cases.forEach(([input, expected]) => {
    it(`devrait transformer ${JSON.stringify(input)} en ${expected}`, () => {
      expect(parseAmount(input)).toBe(expected);
    });
  });

  it('devrait gérer les signes négatifs alternatifs', () => {
    expect(parseAmount("−1500")).toBe(-1500); // Tiret long
  });
});

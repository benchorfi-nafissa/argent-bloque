import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAPPING_FIELDS, suggestColumns, type MappingField } from './index';

interface FixtureMapping {
  columns: Record<MappingField, string>;
  expected: {
    headers: string[];
  };
}

function loadMapping(name: string): FixtureMapping {
  const raw = readFileSync(`test-data/mappings/${name}.mapping.json`, 'utf8');
  return JSON.parse(raw) as FixtureMapping;
}

describe('T06 — suggestColumns', () => {
  it.each([
    '01_yalidine_fictif',
    '02_zrexpress_fictif',
    '03_maystro_fictif',
    '04_cas_limites_fictif',
    '05_windows1252_fictif',
    '06_collage_fictif',
  ])('%s — retrouve exactement les 7 associations du mapping', (name) => {
    const mapping = loadMapping(name);
    const suggested = suggestColumns(mapping.expected.headers);

    const expectedIndices: Record<string, number> = {};
    for (const field of MAPPING_FIELDS) {
      const headerName = mapping.columns[field];
      expectedIndices[field] = mapping.expected.headers.indexOf(headerName);
    }

    expect(suggested).toEqual(expectedIndices);
  });

  it('piège 1 — distingue Montant/COD/Montant colis de Montant payé/versé/Paid amount/Montant reçu', () => {
    expect(
      suggestColumns(['Suivi', 'Statut', 'Montant colis', 'Montant payé']),
    ).toEqual({
      trackingId: 0,
      status: 1,
      codAmount: 2,
      payoutAmount: 3,
    });

    expect(
      suggestColumns(['Tracking', 'Status', 'COD', 'Paid amount']),
    ).toEqual({
      trackingId: 0,
      status: 1,
      codAmount: 2,
      payoutAmount: 3,
    });

    expect(
      suggestColumns(['N° suivi', 'Statut', 'Montant', 'Montant versé']),
    ).toEqual({
      trackingId: 0,
      status: 1,
      codAmount: 2,
      payoutAmount: 3,
    });

    expect(
      suggestColumns(['Suivi', 'Statut', 'Montant', 'Montant reçu']),
    ).toEqual({
      trackingId: 0,
      status: 1,
      codAmount: 2,
      payoutAmount: 3,
    });
  });

  it('piège 2 — ne propose jamais Créé le, Created ou date_creation pour deliveredAt ou payoutDate', () => {
    const suggested = suggestColumns([
      'Tracking',
      'Created',
      'Créé le',
      'date_creation',
      'Status',
      'COD',
    ]);

    expect(suggested.deliveredAt).toBeUndefined();
    expect(suggested.payoutDate).toBeUndefined();
    expect(suggested).toEqual({
      trackingId: 0,
      status: 4,
      codAmount: 5,
    });
  });

  it('piège 3 — associe Frais, Delivery fee et frais_livraison à deliveryFee', () => {
    expect(suggestColumns(['Frais']).deliveryFee).toBe(0);
    expect(suggestColumns(['Delivery fee']).deliveryFee).toBe(0);
    expect(suggestColumns(['frais_livraison']).deliveryFee).toBe(0);
  });

  it('ne propose jamais les colonnes personnelles (C5)', () => {
    const headers = [
      'client',
      'telephone',
      'Customer',
      'Phone',
      'Destinataire',
      'Wilaya',
      'Adresse',
    ];
    expect(suggestColumns(headers)).toEqual({});
  });

  it('ne propose rien en cas d’ambiguïté entre deux colonnes candidates', () => {
    const suggested = suggestColumns(['Suivi', 'Statut', 'Montant', 'Total']);
    expect(suggested.codAmount).toBeUndefined();
    expect(suggested).toEqual({
      trackingId: 0,
      status: 1,
    });
  });
});

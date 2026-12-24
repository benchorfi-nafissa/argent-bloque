import { describe, expect, it } from 'vitest';
import { suggestStatuses } from './suggestStatuses';

describe('T08 — suggestStatuses', () => {
  it('propose delivered pour Livré, livré, Delivered et Livré à domicile', () => {
    expect(
      suggestStatuses(['Livré', 'livré', 'Delivered', 'Livré à domicile']),
    ).toEqual({
      livré: 'delivered',
      delivered: 'delivered',
      'livré à domicile': 'delivered',
    });
  });

  it('propose returned pour Retourné, Retourné au vendeur, Returned et retour', () => {
    expect(
      suggestStatuses([
        'Retourné',
        'Retourné au vendeur',
        'Returned',
        'retour',
      ]),
    ).toEqual({
      retourné: 'returned',
      'retourné au vendeur': 'returned',
      returned: 'returned',
      retour: 'returned',
    });
  });

  it('propose in_progress pour En cours de livraison, In transit et en attente', () => {
    expect(
      suggestStatuses(['En cours de livraison', 'In transit', 'en attente']),
    ).toEqual({
      'en cours de livraison': 'in_progress',
      'in transit': 'in_progress',
      'en attente': 'in_progress',
    });
  });

  it('propose ignored pour Annulé', () => {
    expect(suggestStatuses(['Annulé', 'Cancelled'])).toEqual({
      annulé: 'ignored',
      cancelled: 'ignored',
    });
  });

  it('ne propose aucune suggestion pour Non livré, Retour en cours et ???', () => {
    expect(
      suggestStatuses(['Non livré', 'Retour en cours', '???', 'livraison']),
    ).toEqual({});
  });
});

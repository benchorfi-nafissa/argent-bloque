import type { CanonicalStatus } from '../domain/types';

export const STATUS_NEGATIONS: readonly string[] = [
  'non',
  'pas',
  'not',
  'no',
  'ni',
  'aucun',
  'sans',
];

export const STATUS_WORD_SYNONYMS: Record<CanonicalStatus, readonly string[]> =
  {
    delivered: ['livre', 'livree', 'livres', 'delivered', 'encaisse'],
    returned: [
      'retourne',
      'retournee',
      'retournes',
      'returned',
      'retour',
      'return',
    ],
    in_progress: ['transit', 'pending', 'expedie', 'shipping', 'processing'],
    ignored: [
      'annule',
      'annulee',
      'annules',
      'cancelled',
      'canceled',
      'supprime',
    ],
  };

export const STATUS_PHRASE_SYNONYMS: Record<
  CanonicalStatus,
  readonly string[]
> = {
  delivered: [],
  returned: [],
  in_progress: ['en cours', 'in transit', 'en attente'],
  ignored: [],
};

import type { ColumnMapping } from '../domain/types';

export type MappingField = keyof ColumnMapping;

export const MAPPING_FIELDS: readonly MappingField[] = [
  'trackingId',
  'status',
  'codAmount',
  'deliveryFee',
  'deliveredAt',
  'payoutDate',
  'payoutAmount',
] as const;

/**
 * Normalise un en-tête pour la comparaison :
 * sans accents, sans casse, sans ponctuation.
 */
export function normalizeHeader(header: string): string {
  return header
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Synonymes normalisés (français + anglais) par champ cible.
 * Les colonnes personnelles et dates de création n'y figurent jamais.
 */
export const COLUMN_SYNONYMS: Record<MappingField, readonly string[]> = {
  trackingId: [
    'tracking',
    'tracking id',
    'tracking number',
    'suivi',
    'n suivi',
    'no suivi',
    'num suivi',
    'numero suivi',
    'numero de suivi',
    'ref',
    'reference',
    'code suivi',
    'awb',
  ],
  status: ['statut', 'status', 'etat', 'state'],
  codAmount: [
    'montant',
    'cod',
    'cod amount',
    'montant cod',
    'montant colis',
    'montant a encaisser',
    'prix',
    'total',
    'amount',
  ],
  deliveryFee: [
    'frais',
    'frais livraison',
    'frais de livraison',
    'delivery fee',
    'shipping fee',
    'fee',
    'tarif livraison',
  ],
  deliveredAt: [
    'date livraison',
    'date de livraison',
    'livre le',
    'livraison',
    'delivered on',
    'delivered at',
    'delivery date',
  ],
  payoutDate: [
    'date paiement',
    'date de paiement',
    'date paiement vendeur',
    'date reversement',
    'date de reversement',
    'paye le',
    'paiement',
    'verse le',
    'paid on',
    'paid at',
    'payout date',
    'payment date',
  ],
  payoutAmount: [
    'montant paye',
    'montant verse',
    'montant recu',
    'recu',
    'verse',
    'net verse',
    'net paye',
    'paid amount',
    'payout amount',
    'received amount',
  ],
};

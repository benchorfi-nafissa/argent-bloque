import { describe, expect, it } from 'vitest';
import { deriveParcel } from './deriveParcel';
import type { Parcel, Settings } from '../types';

const settings: Settings = {
  normalDelayDays: 7,
  feesDeducted: true,
  returnFeePct: 100,
  toleranceDa: 0,
};

describe('deriveParcel', () => {
  it('R4 — 7 jours d’attente = waiting', () => {
    const parcel: Parcel = {
      courier: 'Test',
      trackingId: 'A',
      status: 'delivered',
      codAmount: 100,
      deliveryFee: 10,
      deliveredAt: '2026-12-08',
    };
    expect(deriveParcel(parcel, settings, '2026-12-15')).toMatchObject({
      payoutState: 'waiting',
      daysWaiting: 7,
    });
  });

  it('R4 — 8 jours d’attente = late', () => {
    const parcel: Parcel = {
      courier: 'Test',
      trackingId: 'A',
      status: 'delivered',
      codAmount: 100,
      deliveryFee: 10,
      deliveredAt: '2026-12-07',
    };
    expect(deriveParcel(parcel, settings, '2026-12-15')).toMatchObject({
      payoutState: 'late',
      daysWaiting: 8,
    });
  });

  it('R4 — avec délai 14, 14 jours = waiting', () => {
    const parcel: Parcel = {
      courier: 'Test',
      trackingId: 'A',
      status: 'delivered',
      codAmount: 100,
      deliveredAt: '2026-12-01',
    };
    expect(deriveParcel(parcel, { ...settings, normalDelayDays: 14 }, '2026-12-15').payoutState).toBe('waiting');
  });

  it('R10 — anomalies de calcul', () => {
    const parcel: Parcel = {
      courier: 'Test',
      trackingId: 'A',
      status: 'delivered',
      deliveryFee: 10,
      deliveredAt: '2026-12-20',
      payoutDate: '2026-12-10',
    };
    expect(deriveParcel(parcel, settings, '2026-12-15')).toMatchObject({
      payoutState: 'received_unknown_amount',
      anomalies: ['MISSING_COD', 'MISSING_PAYOUT_AMOUNT', 'PAYOUT_BEFORE_DELIVERY', 'FUTURE_DATE'],
    });
  });

  it('R5 — gap négatif inférieur à la tolérance = short_paid', () => {
    const parcel: Parcel = {
      courier: 'Test',
      trackingId: 'A',
      status: 'delivered',
      codAmount: 100,
      deliveryFee: 10,
      deliveredAt: '2026-12-01',
      payoutDate: '2026-12-05',
      payoutAmount: 89,
    };
    expect(deriveParcel(parcel, settings, '2026-12-15')).toMatchObject({
      payoutState: 'short_paid',
      gap: -1,
      payoutDelayDays: 4,
    });
  });

  it('R8 — coût d’un retour', () => {
    const parcel: Parcel = {
      courier: 'Test',
      trackingId: 'A',
      status: 'returned',
      deliveryFee: 450,
    };
    expect(deriveParcel(parcel, settings, '2026-12-15').returnCost).toBe(450);
  });
});

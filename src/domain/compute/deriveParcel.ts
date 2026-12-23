import type { DerivedAnomalyCode, DerivedParcel, Parcel, Settings } from '../types';

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isoToUtcDay(value: string): number | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;

  const daysInMonth = month === 2
    ? (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28)
    : [4, 6, 9, 11].includes(month) ? 30 : 31;
  if (day > daysInMonth) return undefined;

  const years = year - 1;
  const priorYears = years * 365 + Math.floor(years / 4) - Math.floor(years / 100) + Math.floor(years / 400);
  const priorMonths = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const monthOffset = priorMonths[month - 1] ?? 0;
  const leapOffset = month > 2 && (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 1 : 0;
  return priorYears + monthOffset + leapOffset + day;
}

export function deriveParcel(parcel: Parcel, settings: Settings, today: string): DerivedParcel {
  const codAmount = parcel.codAmount;
  const expectedAmount = parcel.status !== 'delivered' || codAmount === undefined
    ? 0
    : roundMoney(codAmount - (settings.feesDeducted ? (parcel.deliveryFee ?? 0) : 0));
  const anomalies: DerivedAnomalyCode[] = [];
  const returnCost = parcel.status === 'returned'
    ? roundMoney((parcel.deliveryFee ?? 0) * settings.returnFeePct / 100)
    : 0;

  if (parcel.status !== 'delivered') {
    return {
      ...parcel,
      expectedAmount,
      payoutState: 'not_applicable',
      returnCost,
      anomalies,
    };
  }

  if (codAmount === undefined) anomalies.push('MISSING_COD');

  const deliveredDay = parcel.deliveredAt ? isoToUtcDay(parcel.deliveredAt) : undefined;
  const todayDay = isoToUtcDay(today);
  const payoutDay = parcel.payoutDate ? isoToUtcDay(parcel.payoutDate) : undefined;
  const paid = parcel.payoutDate !== undefined || parcel.payoutAmount !== undefined;

  if (!parcel.deliveredAt) anomalies.push('MISSING_DELIVERY_DATE');
  if (parcel.payoutDate !== undefined && parcel.payoutAmount === undefined) {
    anomalies.push('MISSING_PAYOUT_AMOUNT');
  }
  if (
    deliveredDay !== undefined &&
    payoutDay !== undefined &&
    payoutDay < deliveredDay
  ) {
    anomalies.push('PAYOUT_BEFORE_DELIVERY');
  }
  if (
    deliveredDay !== undefined &&
    todayDay !== undefined &&
    deliveredDay > todayDay
  ) {
    anomalies.push('FUTURE_DATE');
  }

  let payoutDelayDays: number | undefined;
  if (
    deliveredDay !== undefined &&
    payoutDay !== undefined &&
    payoutDay >= deliveredDay
  ) {
    payoutDelayDays = payoutDay - deliveredDay;
  }

  if (paid) {
    if (parcel.payoutDate !== undefined && parcel.payoutAmount === undefined) {
      return {
        ...parcel,
        expectedAmount,
        payoutState: 'received_unknown_amount',
        payoutDelayDays,
        returnCost,
        anomalies,
      };
    }

    if (parcel.payoutAmount === undefined) {
      return {
        ...parcel,
        expectedAmount,
        payoutState: 'received',
        payoutDelayDays,
        returnCost,
        anomalies,
      };
    }

    const gap = roundMoney(parcel.payoutAmount - expectedAmount);
    return {
      ...parcel,
      expectedAmount,
      payoutState: gap < -settings.toleranceDa ? 'short_paid' : 'received',
      payoutDelayDays: anomalies.includes('PAYOUT_BEFORE_DELIVERY') ? undefined : payoutDelayDays,
      gap,
      returnCost,
      anomalies,
    };
  }

  if (!parcel.deliveredAt || deliveredDay === undefined) {
    return {
      ...parcel,
      expectedAmount,
      payoutState: 'unknown_date',
      returnCost,
      anomalies,
    };
  }

  const daysWaiting = todayDay === undefined
    ? 0
    : Math.max(0, todayDay - deliveredDay);
  return {
    ...parcel,
    expectedAmount,
    payoutState: daysWaiting > settings.normalDelayDays ? 'late' : 'waiting',
    daysWaiting,
    returnCost,
    anomalies,
  };
}

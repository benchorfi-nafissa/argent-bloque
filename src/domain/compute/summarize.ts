import type {
  DerivedAnomalyCode,
  DerivedParcel,
  RowIssueCode,
  Summary,
  SummaryBlock,
} from '../types';

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function createEmptyBlock(): SummaryBlock {
  return {
    delivered: 0,
    returned: 0,
    inProgress: 0,
    expectedTotal: 0,
    receivedTotal: 0,
    blockedTotal: 0,
    blockedCount: 0,
    lateTotal: 0,
    lateCount: 0,
    waitingCount: 0,
    unknownDateCount: 0,
    shortPaidTotal: 0,
    shortPaidCount: 0,
    returnRate: 0,
    returnCostTotal: 0,
    avgPayoutDelayDays: null,
  };
}

function addParcel(
  block: SummaryBlock,
  parcel: DerivedParcel,
): void {
  if (parcel.status === 'delivered') {
    block.delivered += 1;
    block.expectedTotal = roundMoney(
      block.expectedTotal + parcel.expectedAmount,
    );

    if (parcel.payoutState === 'received' ||
        parcel.payoutState === 'short_paid') {
      block.receivedTotal = roundMoney(
        block.receivedTotal + (parcel.payoutAmount ?? 0),
      );
    }

    if (
      parcel.payoutState === 'waiting' ||
      parcel.payoutState === 'late' ||
      parcel.payoutState === 'unknown_date'
    ) {
      block.blockedTotal = roundMoney(
        block.blockedTotal + parcel.expectedAmount,
      );
      block.blockedCount += 1;
    }

    if (parcel.payoutState === 'late') {
      block.lateTotal = roundMoney(
        block.lateTotal + parcel.expectedAmount,
      );
      block.lateCount += 1;
    }

    if (parcel.payoutState === 'waiting') {
      block.waitingCount += 1;
    }

    if (parcel.payoutState === 'unknown_date') {
      block.unknownDateCount += 1;
    }

    if (parcel.payoutState === 'short_paid' && parcel.gap !== undefined) {
      block.shortPaidTotal = roundMoney(
        block.shortPaidTotal + parcel.gap,
      );
      block.shortPaidCount += 1;
    }
  }

  if (parcel.status === 'returned') {
    block.returned += 1;
    block.returnCostTotal = roundMoney(
      block.returnCostTotal + parcel.returnCost,
    );
  }

  if (parcel.status === 'in_progress') {
    block.inProgress += 1;
  }
}

function finalizeBlock(
  block: SummaryBlock,
  payoutDelays: number[],
): SummaryBlock {
  const totalParcels = block.delivered + block.returned;

  block.returnRate =
    totalParcels === 0
      ? 0
      : Number((block.returned / totalParcels).toFixed(6));

  block.avgPayoutDelayDays =
    payoutDelays.length === 0
      ? null
      : Number(
          (
            payoutDelays.reduce((sum, delay) => sum + delay, 0) /
            payoutDelays.length
          ).toFixed(2),
        );

  return block;
}

export function summarize(
  parcels: DerivedParcel[],
  rowIssues: {
    code: RowIssueCode;
    rowNumber: number;
    field?: string;
  }[] = [],
): Summary {
  const global = createEmptyBlock();
  const byCourier: Record<string, SummaryBlock> = {};

  const globalDelays: number[] = [];
  const courierDelays: Record<string, number[]> = {};

  const anomalies: Partial<
    Record<RowIssueCode | DerivedAnomalyCode, number>
  > = {};

  for (const issue of rowIssues) {
    anomalies[issue.code] = (anomalies[issue.code] ?? 0) + 1;
  }

  for (const parcel of parcels) {
    if (!byCourier[parcel.courier]) {
      byCourier[parcel.courier] = createEmptyBlock();
      courierDelays[parcel.courier] = [];
    }

    const courierBlock = byCourier[parcel.courier];
    if (!courierBlock) {
      continue;
    }
    addParcel(global, parcel);
    addParcel(courierBlock, parcel);

    if (
      parcel.payoutDelayDays !== undefined &&
      !parcel.anomalies.includes('PAYOUT_BEFORE_DELIVERY')
    ) {
      globalDelays.push(parcel.payoutDelayDays);
      const delays = courierDelays[parcel.courier];
      if (delays) {
        delays.push(parcel.payoutDelayDays);
}
    }

    for (const anomaly of parcel.anomalies) {
      anomalies[anomaly] = (anomalies[anomaly] ?? 0) + 1;
    }
  }

  finalizeBlock(global, globalDelays);

  for (const courier of Object.keys(byCourier)) {
    const block = byCourier[courier];
    const delays = courierDelays[courier];
    
    if (block && delays) {
      finalizeBlock(block, delays);
    }
  }

  return {
    global,
    byCourier,
    anomalies,
  };
}

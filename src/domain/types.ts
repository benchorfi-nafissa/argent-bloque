
export type CanonicalStatus =
  | 'delivered'
  | 'returned'
  | 'in_progress'
  | 'ignored';

export interface RawTable {
  headers: string[];
  rows: string[][];
  sourceName: string;
}

export interface ColumnMapping {
  trackingId: number;
  status: number;
  codAmount: number;
  deliveryFee?: number;
  deliveredAt?: number;
  payoutDate?: number;
  payoutAmount?: number;
}

export type StatusMapping = Record<string, CanonicalStatus>;

export interface Parcel {
  courier: string;
  trackingId: string;
  status: Exclude<CanonicalStatus, 'ignored'>;
  codAmount?: number;
  deliveryFee?: number;
  deliveredAt?: string;
  payoutDate?: string;
  payoutAmount?: number;
}

export type RowIssueCode =
  | 'MISSING_TRACKING'
  | 'DUPLICATE'
  | 'UNPARSEABLE_VALUE';

export interface RowIssue {
  code: RowIssueCode;
  rowNumber: number;
  field?: keyof ColumnMapping;
}

export interface NormalizeResult {
  parcels: Parcel[];
  issues: RowIssue[];
  ignoredCount: number;
}

export type DerivedAnomalyCode =
  | 'MISSING_COD'
  | 'MISSING_DELIVERY_DATE'
  | 'MISSING_PAYOUT_AMOUNT'
  | 'PAYOUT_BEFORE_DELIVERY'
  | 'FUTURE_DATE';

export type PayoutState =
  | 'not_applicable'
  | 'waiting'
  | 'late'
  | 'unknown_date'
  | 'received'
  | 'short_paid'
  | 'received_unknown_amount';

export interface Settings {
  normalDelayDays: number;
  feesDeducted: boolean;
  returnFeePct: number;
  toleranceDa: number;
}

export interface DerivedParcel extends Parcel {
  expectedAmount: number;
  payoutState: PayoutState;
  daysWaiting?: number;
  payoutDelayDays?: number;
  gap?: number;
  returnCost: number;
  anomalies: DerivedAnomalyCode[];
}

export interface SummaryBlock {
  delivered: number;
  returned: number;
  inProgress: number;
  expectedTotal: number;
  receivedTotal: number;
  blockedTotal: number;
  blockedCount: number;
  lateTotal: number;
  lateCount: number;
  waitingCount: number;
  unknownDateCount: number;
  shortPaidTotal: number;
  shortPaidCount: number;
  returnRate: number;
  returnCostTotal: number;
  avgPayoutDelayDays: number | null;
}

export interface Summary {
  global: SummaryBlock;
  byCourier: Record<string, SummaryBlock>;
  anomalies: Partial<Record<RowIssueCode | DerivedAnomalyCode, number>>;
}

export interface Dataset {
  id: string;
  courier: string;
  sourceName: string;
  stage: 'imported' | 'columns_mapped' | 'ready';
  raw?: RawTable;
  columnMapping?: ColumnMapping;
  parcels?: Parcel[];
  issues?: RowIssue[];
  ignoredCount?: number;
}

export interface AppState {
  settings: Settings;
  today: string;
  datasets: Dataset[];
}

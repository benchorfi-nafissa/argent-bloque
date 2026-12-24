import { normalizeRows } from '../domain/normalize/normalizeRows';
import type { ColumnMapping, Dataset, StatusMapping } from '../domain/types';
import { buildRawTableFromText } from '../import';
import yalidineCsv from './01_yalidine_fictif.csv?raw';
import zrexpressCsv from './02_zrexpress_fictif.csv?raw';
import maystroCsv from './03_maystro_fictif.csv?raw';

export const DEMO_TODAY = '2026-12-15';

interface DemoSource {
  id: string;
  courier: string;
  sourceName: string;
  csvText: string;
  columns: ColumnMapping;
  statuses: StatusMapping;
}

const DEMO_SOURCES: readonly DemoSource[] = [
  {
    id: 'demo-yalidine',
    courier: 'Yalidine',
    sourceName: '01_yalidine_fictif.csv',
    csvText: yalidineCsv,
    columns: {
      trackingId: 0,
      codAmount: 5,
      deliveryFee: 6,
      status: 7,
      deliveredAt: 8,
      payoutDate: 9,
      payoutAmount: 10,
    },
    statuses: {
      livré: 'delivered',
      'retourné au vendeur': 'returned',
    },
  },
  {
    id: 'demo-zrexpress',
    courier: 'ZR Express',
    sourceName: '02_zrexpress_fictif.csv',
    csvText: zrexpressCsv,
    columns: {
      trackingId: 0,
      codAmount: 5,
      deliveryFee: 6,
      status: 7,
      deliveredAt: 8,
      payoutDate: 9,
      payoutAmount: 10,
    },
    statuses: {
      delivered: 'delivered',
      returned: 'returned',
      'in transit': 'in_progress',
    },
  },
  {
    id: 'demo-maystro',
    courier: 'Maystro',
    sourceName: '03_maystro_fictif.csv',
    csvText: maystroCsv,
    columns: {
      trackingId: 0,
      codAmount: 4,
      deliveryFee: 5,
      status: 6,
      deliveredAt: 7,
      payoutDate: 8,
      payoutAmount: 9,
    },
    statuses: {
      livré: 'delivered',
    },
  },
];

export function loadDemoDatasets(): Dataset[] {
  return DEMO_SOURCES.map((source) => {
    const { table } = buildRawTableFromText(source.csvText, source.sourceName);
    const normalized = normalizeRows({
      raw: table,
      columns: source.columns,
      statuses: source.statuses,
      courier: source.courier,
    });

    return {
      id: source.id,
      courier: source.courier,
      sourceName: source.sourceName,
      stage: 'ready',
      parcels: normalized.parcels,
      issues: normalized.issues,
      ignoredCount: normalized.ignoredCount,
    };
  });
}

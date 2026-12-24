import { deriveParcel } from '../domain/compute/deriveParcel';
import { summarize } from '../domain/compute/summarize';
import type {
  Dataset,
  DerivedParcel,
  Parcel,
  RowIssue,
  Settings,
  Summary,
} from '../domain/types';

export interface MergedParcelsResult {
  parcels: Parcel[];
  duplicateIssues: RowIssue[];
  duplicateCount: number;
}

export function selectParcels(
  datasets: readonly Dataset[],
): MergedParcelsResult {
  const seen = new Set<string>();
  const parcels: Parcel[] = [];
  const duplicateIssues: RowIssue[] = [];

  for (const dataset of datasets) {
    if (dataset.stage !== 'ready' || !dataset.parcels) continue;
    for (let index = 0; index < dataset.parcels.length; index += 1) {
      const parcel = dataset.parcels[index];
      if (!parcel) continue;
      const key = `${parcel.courier}::${parcel.trackingId}`;
      if (seen.has(key)) {
        duplicateIssues.push({ code: 'DUPLICATE', rowNumber: index + 1 });
        continue;
      }
      seen.add(key);
      parcels.push(parcel);
    }
  }

  return {
    parcels,
    duplicateIssues,
    duplicateCount: duplicateIssues.length,
  };
}

export function selectIssues(datasets: readonly Dataset[]): RowIssue[] {
  const issues: RowIssue[] = [];
  for (const dataset of datasets) {
    if (dataset.stage !== 'ready' || !dataset.issues) continue;
    issues.push(...dataset.issues);
  }
  return issues;
}

export function selectDerived(
  parcels: readonly Parcel[],
  settings: Settings,
  today: string,
): DerivedParcel[] {
  return parcels.map((parcel) => deriveParcel(parcel, settings, today));
}

export function selectSummary(
  derived: readonly DerivedParcel[],
  issues: readonly RowIssue[],
): Summary {
  return summarize([...derived], [...issues]);
}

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

export function selectParcels(datasets: readonly Dataset[]): Parcel[] {
  const seen = new Set<string>();
  const result: Parcel[] = [];

  for (const dataset of datasets) {
    if (dataset.stage !== 'ready' || !dataset.parcels) continue;
    for (const parcel of dataset.parcels) {
      const key = `${parcel.courier}::${parcel.trackingId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(parcel);
    }
  }

  return result;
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

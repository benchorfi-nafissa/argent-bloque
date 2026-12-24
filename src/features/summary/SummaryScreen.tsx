import { useMemo } from 'react';
import {
  selectDerived,
  selectIssues,
  selectParcels,
  selectSummary,
} from '../../app/selectors';
import { useAppState } from '../../app/useAppState';
import fr from '../../i18n/fr';
import { AnomaliesList } from './AnomaliesList';
import { CourierTable } from './CourierTable';
import { KpiCards } from './KpiCards';
import { ParcelsTable } from './ParcelsTable';
import styles from './SummaryScreen.module.css';

interface SummaryScreenProps {
  onImportClick: () => void;
}

export function SummaryScreen({ onImportClick }: SummaryScreenProps) {
  const { state } = useAppState();

  const parcels = useMemo(
    () => selectParcels(state.datasets),
    [state.datasets],
  );
  const issues = useMemo(() => selectIssues(state.datasets), [state.datasets]);
  const derived = useMemo(
    () => selectDerived(parcels, state.settings, state.today),
    [parcels, state.settings, state.today],
  );
  const summary = useMemo(
    () => selectSummary(derived, issues),
    [derived, issues],
  );

  if (parcels.length === 0) {
    return (
      <section className={styles.emptyState} aria-labelledby="summary-empty">
        <h2 id="summary-empty" className={styles.emptyTitle}>
          {fr.summary.emptyTitle}
        </h2>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={onImportClick}
        >
          {fr.summary.emptyAction}
        </button>
      </section>
    );
  }

  return (
    <section className={styles.container} aria-labelledby="summary-title">
      <div className={styles.topBar}>
        <h2 id="summary-title" className={styles.title}>
          {fr.summary.title}
        </h2>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onImportClick}
        >
          {fr.summary.importAnotherButton}
        </button>
      </div>

      <KpiCards global={summary.global} />
      <CourierTable byCourier={summary.byCourier} />
      <ParcelsTable parcels={derived} />
      <AnomaliesList anomalies={summary.anomalies} rowIssues={issues} />
    </section>
  );
}

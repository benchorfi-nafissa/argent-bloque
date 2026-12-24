import { useState } from 'react';
import { useAppState } from '../../app/useAppState';
import fr from '../../i18n/fr';
import styles from './DatasetList.module.css';

export function DatasetList() {
  const { state, dispatch } = useAppState();
  const [confirmReset, setConfirmReset] = useState(false);

  const readyDatasets = state.datasets.filter(
    (dataset) => dataset.stage === 'ready',
  );

  if (readyDatasets.length === 0) {
    return null;
  }

  return (
    <section className={styles.section} aria-label={fr.summary.datasets.title}>
      <div className={styles.header}>
        <h3 className={styles.title}>{fr.summary.datasets.title}</h3>
        {!confirmReset ? (
          <button
            type="button"
            className={styles.dangerOutlineButton}
            onClick={() => setConfirmReset(true)}
          >
            {fr.summary.datasets.resetAllButton}
          </button>
        ) : (
          <div className={styles.confirmGroup} role="group">
            <span className={styles.confirmText}>
              {fr.summary.datasets.confirmResetPrompt}
            </span>
            <button
              type="button"
              className={styles.dangerButton}
              onClick={() => {
                dispatch({ type: 'RESET_ALL' });
                setConfirmReset(false);
              }}
            >
              {fr.summary.datasets.confirmResetYes}
            </button>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => setConfirmReset(false)}
            >
              {fr.summary.datasets.confirmResetCancel}
            </button>
          </div>
        )}
      </div>

      <ul className={styles.list}>
        {readyDatasets.map((dataset) => {
          const parcelCount = dataset.parcels?.length ?? 0;
          const anomalyCount = dataset.issues?.length ?? 0;
          return (
            <li key={dataset.id} className={styles.item}>
              <div className={styles.info}>
                <strong className={styles.courier}>{dataset.courier}</strong>
                <span className={styles.sourceName}>{dataset.sourceName}</span>
                <span className={styles.meta}>
                  {fr.summary.datasets.parcelCount(parcelCount)} ·{' '}
                  {fr.summary.datasets.anomalyCount(anomalyCount)}
                </span>
              </div>
              <button
                type="button"
                className={styles.secondaryButton}
                aria-label={`${fr.summary.datasets.removeButton} ${dataset.courier} ${dataset.sourceName}`}
                onClick={() =>
                  dispatch({
                    type: 'REMOVE_DATASET',
                    payload: { id: dataset.id },
                  })
                }
              >
                {fr.summary.datasets.removeButton}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

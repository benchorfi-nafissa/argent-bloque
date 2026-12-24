import { useId, useMemo, useState } from 'react';
import { useAppState } from '../../app/useAppState';
import { normalizeRows } from '../../domain/normalize/normalizeRows';
import type {
  CanonicalStatus,
  Dataset,
  StatusMapping,
} from '../../domain/types';
import fr from '../../i18n/fr';
import { suggestStatuses } from '../../mapping';
import {
  STATUS_OPTIONS,
  allStatusesMapped,
  extractDistinctStatuses,
  formatRowIssue,
} from './statusHelpers';
import styles from './StatusMappingScreen.module.css';

interface StatusMappingScreenProps {
  dataset: Dataset;
  onBack?: () => void;
  onContinue?: () => void;
  onReimport?: () => void;
}

function StatusRow({
  label,
  count,
  value,
  onChange,
}: {
  label: string;
  count: number;
  value: CanonicalStatus | undefined;
  onChange: (next: CanonicalStatus | undefined) => void;
}) {
  const selectId = useId();

  return (
    <div className={styles.statusCard}>
      <div className={styles.statusHeader}>
        <label htmlFor={selectId} className={styles.label}>
          {label}
        </label>
        <span className={styles.countBadge}>
          {fr.statuses.parcelCount(count)}
        </span>
      </div>

      <select
        id={selectId}
        className={styles.select}
        value={value ?? ''}
        onChange={(event) => {
          const val = event.target.value;
          onChange(val === '' ? undefined : (val as CanonicalStatus));
        }}
      >
        <option value="">{fr.statuses.noneOption}</option>
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function StatusMappingScreen({
  dataset,
  onBack,
  onContinue,
  onReimport,
}: StatusMappingScreenProps) {
  const { dispatch } = useAppState();

  const entries = useMemo(() => {
    if (!dataset.raw || !dataset.columnMapping) return [];
    return extractDistinctStatuses(
      dataset.raw.rows,
      dataset.columnMapping.status,
    );
  }, [dataset.raw, dataset.columnMapping]);

  const [statuses, setStatuses] = useState<StatusMapping>(() =>
    suggestStatuses(entries.map((entry) => entry.label)),
  );

  function handleStatusChange(key: string, next: CanonicalStatus | undefined) {
    setStatuses((prev) => {
      const updated = { ...prev };
      if (next === undefined) {
        delete updated[key];
      } else {
        updated[key] = next;
      }
      return updated;
    });
  }

  function handleValidate() {
    if (!dataset.raw || !dataset.columnMapping) return;
    if (!allStatusesMapped(entries, statuses)) return;

    const result = normalizeRows({
      raw: dataset.raw,
      columns: dataset.columnMapping,
      statuses,
      courier: dataset.courier,
    });

    dispatch({
      type: 'FINALIZE_DATASET',
      payload: {
        id: dataset.id,
        parcels: result.parcels,
        issues: result.issues,
        ignoredCount: result.ignoredCount,
      },
    });
  }

  if (dataset.stage === 'ready') {
    const parcelsCount = dataset.parcels?.length ?? 0;
    const ignoredCount = dataset.ignoredCount ?? 0;
    const issues = dataset.issues ?? [];

    return (
      <section className={styles.container} aria-labelledby="statuses-done">
        <header className={styles.header}>
          <h2 id="statuses-done" className={styles.title}>
            {fr.statuses.confirmationTitle}
          </h2>
          <p className={styles.summaryLine}>
            {fr.statuses.confirmationSummary(
              parcelsCount,
              ignoredCount,
              issues.length,
            )}
          </p>
        </header>

        <p className={styles.noticeBox}>{fr.statuses.reimportNotice}</p>

        {issues.length > 0 && (
          <div className={styles.issuesBox}>
            <h3 className={styles.issuesTitle}>{fr.statuses.issuesTitle}</h3>
            <ul className={styles.issuesList}>
              {issues.map((issue, idx) => (
                <li key={`${issue.code}-${issue.rowNumber}-${idx}`}>
                  {formatRowIssue(issue)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.actions}>
          {onReimport && (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onReimport}
            >
              {fr.statuses.reimportButton}
            </button>
          )}
          {onContinue && (
            <button
              type="button"
              className={styles.primaryButton}
              onClick={onContinue}
            >
              {fr.statuses.continueButton}
            </button>
          )}
        </div>
      </section>
    );
  }

  const canValidate =
    dataset.raw !== undefined &&
    dataset.columnMapping !== undefined &&
    allStatusesMapped(entries, statuses);

  return (
    <section className={styles.container} aria-labelledby="statuses-title">
      <header className={styles.header}>
        <h2 id="statuses-title" className={styles.title}>
          {fr.statuses.title}
        </h2>
        <p className={styles.subtitle}>
          {fr.statuses.subtitle} ({dataset.courier} — {dataset.sourceName})
        </p>
      </header>

      {entries.length === 0 ? (
        <p className={styles.emptyNotice}>{fr.statuses.noStatusesFound}</p>
      ) : (
        <div className={styles.statusList}>
          {entries.map((entry) => (
            <StatusRow
              key={entry.key}
              label={entry.label}
              count={entry.count}
              value={statuses[entry.key]}
              onChange={(next) => handleStatusChange(entry.key, next)}
            />
          ))}
        </div>
      )}

      <div className={styles.actions}>
        {onBack && (
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onBack}
          >
            {fr.statuses.backButton}
          </button>
        )}
        <button
          type="button"
          className={styles.primaryButton}
          disabled={!canValidate}
          onClick={handleValidate}
        >
          {fr.statuses.validateButton}
        </button>
      </div>
    </section>
  );
}

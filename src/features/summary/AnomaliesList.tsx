import type {
  DerivedAnomalyCode,
  RowIssue,
  RowIssueCode,
} from '../../domain/types';
import fr from '../../i18n/fr';
import styles from './SummaryScreen.module.css';

interface AnomaliesListProps {
  anomalies: Partial<Record<RowIssueCode | DerivedAnomalyCode, number>>;
  rowIssues: readonly RowIssue[];
}

const ANOMALY_CODES: readonly (RowIssueCode | DerivedAnomalyCode)[] = [
  'MISSING_TRACKING',
  'DUPLICATE',
  'UNPARSEABLE_VALUE',
  'MISSING_COD',
  'MISSING_DELIVERY_DATE',
  'MISSING_PAYOUT_AMOUNT',
  'PAYOUT_BEFORE_DELIVERY',
  'FUTURE_DATE',
];

const ROW_ISSUE_CODES = new Set<RowIssueCode | DerivedAnomalyCode>([
  'MISSING_TRACKING',
  'DUPLICATE',
  'UNPARSEABLE_VALUE',
]);

export function AnomaliesList({ anomalies, rowIssues }: AnomaliesListProps) {
  const entries = ANOMALY_CODES.filter((code) => (anomalies[code] ?? 0) > 0);

  return (
    <section className={styles.section} aria-labelledby="anomalies-title">
      <h3 id="anomalies-title" className={styles.sectionTitle}>
        {fr.summary.anomalies.title}
      </h3>

      {entries.length === 0 ? (
        <p className={styles.emptyNotice}>{fr.summary.anomalies.empty}</p>
      ) : (
        <ul className={styles.anomaliesList}>
          {entries.map((code) => {
            const count = anomalies[code] ?? 0;
            const matchingRows = ROW_ISSUE_CODES.has(code)
              ? rowIssues.filter((issue) => issue.code === code)
              : [];

            return (
              <li key={code} className={styles.anomalyItem}>
                <div className={styles.anomalyHeader}>
                  <span className={styles.anomalyLabel}>
                    {fr.summary.anomalies.labels[code]}
                  </span>
                  <span className={styles.anomalyCount}>{count}</span>
                </div>

                {matchingRows.length > 0 && (
                  <details className={styles.anomalyDetails}>
                    <summary>{fr.summary.anomalies.showRows}</summary>
                    <p className={styles.anomalyRows}>
                      {matchingRows
                        .map((issue) =>
                          issue.field
                            ? `${fr.statuses.issueLinePrefix(issue.rowNumber)} (${fr.statuses.fieldLabels[issue.field]})`
                            : fr.statuses.issueLinePrefix(issue.rowNumber),
                        )
                        .join(', ')}
                    </p>
                  </details>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

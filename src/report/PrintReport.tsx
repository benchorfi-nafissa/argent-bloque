import { formatDateFr } from '../app/today';
import type { DerivedParcel, Settings, Summary } from '../domain/types';
import {
  formatDa,
  formatDays,
  formatPercent,
} from '../features/summary/formatters';
import fr from '../i18n/fr';
import styles from './PrintReport.module.css';

interface PrintReportProps {
  summary: Summary;
  derivedParcels: readonly DerivedParcel[];
  settings: Settings;
  today: string;
}

const MAX_FOLLOW_UP_ROWS = 50;

export function PrintReport({
  summary,
  derivedParcels,
  settings,
  today,
}: PrintReportProps) {
  const { global, byCourier } = summary;
  const courierRows = Object.entries(byCourier).sort(
    ([, a], [, b]) => b.blockedTotal - a.blockedTotal,
  );

  const followUpParcels = derivedParcels
    .filter(
      (parcel) =>
        parcel.payoutState === 'late' || parcel.payoutState === 'short_paid',
    )
    .sort((a, b) => {
      const aLate = a.payoutState === 'late' ? 1 : 0;
      const bLate = b.payoutState === 'late' ? 1 : 0;
      if (aLate !== bLate) return bLate - aLate;
      return (b.daysWaiting ?? -1) - (a.daysWaiting ?? -1);
    });

  const shownFollowUps = followUpParcels.slice(0, MAX_FOLLOW_UP_ROWS);
  const remainingCount = Math.max(
    0,
    followUpParcels.length - shownFollowUps.length,
  );

  return (
    <article className={styles.sheet} aria-label={fr.report.printTitle}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>{fr.report.printTitle}</h2>
          <p className={styles.meta}>
            {fr.report.dateLabel} {formatDateFr(today)}
          </p>
        </div>
        <p className={styles.settingsMeta}>
          {fr.report.settingsSummary(
            settings.normalDelayDays,
            settings.feesDeducted,
          )}
        </p>
      </header>

      <section className={styles.kpiGrid} aria-label={fr.report.keyFigures}>
        <div className={styles.kpiItem}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.blocked}</span>
          <strong>{formatDa(global.blockedTotal)}</strong>
        </div>
        <div className={styles.kpiItem}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.late}</span>
          <strong>
            {formatDa(global.lateTotal)} ({global.lateCount})
          </strong>
        </div>
        <div className={styles.kpiItem}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.shortPaid}</span>
          <strong>
            {formatDa(Math.abs(global.shortPaidTotal))} ({global.shortPaidCount}
            )
          </strong>
        </div>
        <div className={styles.kpiItem}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.expected}</span>
          <strong>{formatDa(global.expectedTotal)}</strong>
        </div>
        <div className={styles.kpiItem}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.received}</span>
          <strong>{formatDa(global.receivedTotal)}</strong>
        </div>
        <div className={styles.kpiItem}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.returnRate}</span>
          <strong>
            {formatPercent(global.returnRate)} ({global.returned})
          </strong>
        </div>
        <div className={styles.kpiItem}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.returnCost}</span>
          <strong>{formatDa(global.returnCostTotal)}</strong>
        </div>
        <div className={styles.kpiItem}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.avgDelay}</span>
          <strong>{formatDays(global.avgPayoutDelayDays)}</strong>
        </div>
      </section>

      {courierRows.length > 0 && (
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>
            {fr.summary.courierTable.title}
          </h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{fr.summary.courierTable.courier}</th>
                <th scope="col">{fr.summary.courierTable.delivered}</th>
                <th scope="col">{fr.summary.courierTable.returned}</th>
                <th scope="col">{fr.summary.courierTable.blocked}</th>
                <th scope="col">{fr.summary.courierTable.late}</th>
                <th scope="col">{fr.summary.courierTable.shortPaid}</th>
                <th scope="col">{fr.summary.courierTable.avgDelay}</th>
              </tr>
            </thead>
            <tbody>
              {courierRows.map(([courier, block]) => (
                <tr key={courier}>
                  <th scope="row">{courier}</th>
                  <td>{block.delivered}</td>
                  <td>{block.returned}</td>
                  <td>{formatDa(block.blockedTotal)}</td>
                  <td>{formatDa(block.lateTotal)}</td>
                  <td>{formatDa(block.shortPaidTotal)}</td>
                  <td>{formatDays(block.avgPayoutDelayDays)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>{fr.report.followUpTitle}</h3>
        {shownFollowUps.length === 0 ? (
          <p className={styles.emptyFollowUp}>{fr.report.noFollowUp}</p>
        ) : (
          <>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">
                    {fr.summary.parcelsTable.columns.trackingId}
                  </th>
                  <th scope="col">{fr.summary.parcelsTable.columns.courier}</th>
                  <th scope="col">{fr.summary.parcelsTable.columns.state}</th>
                  <th scope="col">
                    {fr.summary.parcelsTable.columns.expected}
                  </th>
                  <th scope="col">{fr.summary.parcelsTable.columns.detail}</th>
                </tr>
              </thead>
              <tbody>
                {shownFollowUps.map((parcel) => (
                  <tr key={`${parcel.courier}-${parcel.trackingId}`}>
                    <th scope="row">{parcel.trackingId}</th>
                    <td>{parcel.courier}</td>
                    <td>
                      {fr.summary.parcelsTable.states[parcel.payoutState]}
                    </td>
                    <td>{formatDa(parcel.expectedAmount)}</td>
                    <td>
                      {parcel.payoutState === 'short_paid' &&
                      parcel.gap !== undefined
                        ? formatDa(parcel.gap)
                        : formatDays(parcel.daysWaiting)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {remainingCount > 0 && (
              <p className={styles.moreRows}>
                {fr.report.moreRows(remainingCount)}
              </p>
            )}
          </>
        )}
      </section>

      <footer className={styles.footer}>{fr.report.printFooter}</footer>
    </article>
  );
}

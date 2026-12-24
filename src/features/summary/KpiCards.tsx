import type { SummaryBlock } from '../../domain/types';
import fr from '../../i18n/fr';
import { formatDa, formatDays, formatPercent } from './formatters';
import styles from './SummaryScreen.module.css';

interface KpiCardsProps {
  global: SummaryBlock;
}

export function KpiCards({ global }: KpiCardsProps) {
  return (
    <div className={styles.kpiWrapper}>
      <div className={styles.primaryKpiGrid}>
        <article className={`${styles.kpiCard} ${styles.kpiPrimary}`}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.blocked}</span>
          <strong className={styles.kpiValue}>
            {formatDa(global.blockedTotal)}
          </strong>
          <span className={styles.kpiSub}>
            {fr.summary.kpi.parcelCount(global.blockedCount)}
          </span>
        </article>

        <article className={`${styles.kpiCard} ${styles.kpiWarning}`}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.late}</span>
          <strong className={styles.kpiValue}>
            {formatDa(global.lateTotal)}
          </strong>
          <span className={styles.kpiSub}>
            {fr.summary.kpi.parcelCount(global.lateCount)}
          </span>
        </article>

        <article className={`${styles.kpiCard} ${styles.kpiDanger}`}>
          <span className={styles.kpiLabel}>{fr.summary.kpi.shortPaid}</span>
          <strong className={styles.kpiValue}>
            {formatDa(Math.abs(global.shortPaidTotal))}
          </strong>
          <span className={styles.kpiSub}>
            {fr.summary.kpi.parcelCount(global.shortPaidCount)}
          </span>
        </article>
      </div>

      <div className={styles.secondaryKpiGrid}>
        <article className={styles.secondaryCard}>
          <span className={styles.secondaryLabel}>
            {fr.summary.kpi.expected}
          </span>
          <strong className={styles.secondaryValue}>
            {formatDa(global.expectedTotal)}
          </strong>
        </article>

        <article className={styles.secondaryCard}>
          <span className={styles.secondaryLabel}>
            {fr.summary.kpi.received}
          </span>
          <strong className={styles.secondaryValue}>
            {formatDa(global.receivedTotal)}
          </strong>
        </article>

        <article className={styles.secondaryCard}>
          <span className={styles.secondaryLabel}>
            {fr.summary.kpi.returnRate}
          </span>
          <strong className={styles.secondaryValue}>
            {formatPercent(global.returnRate)} ({global.returned})
          </strong>
        </article>

        <article className={styles.secondaryCard}>
          <span className={styles.secondaryLabel}>
            {fr.summary.kpi.returnCost}
          </span>
          <strong className={styles.secondaryValue}>
            {formatDa(global.returnCostTotal)}
          </strong>
        </article>

        <article className={styles.secondaryCard}>
          <span className={styles.secondaryLabel}>
            {fr.summary.kpi.avgDelay}
          </span>
          <strong className={styles.secondaryValue}>
            {formatDays(global.avgPayoutDelayDays)}
          </strong>
        </article>
      </div>
    </div>
  );
}

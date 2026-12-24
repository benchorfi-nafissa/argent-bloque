import { useMemo } from 'react';
import type { SummaryBlock } from '../../domain/types';
import fr from '../../i18n/fr';
import { formatDa, formatDays } from './formatters';
import styles from './SummaryScreen.module.css';

interface CourierTableProps {
  byCourier: Record<string, SummaryBlock>;
}

export function CourierTable({ byCourier }: CourierTableProps) {
  const rows = useMemo(
    () =>
      Object.entries(byCourier).sort(
        ([, a], [, b]) => b.blockedTotal - a.blockedTotal,
      ),
    [byCourier],
  );

  if (rows.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="courier-table-title">
      <h3 id="courier-table-title" className={styles.sectionTitle}>
        {fr.summary.courierTable.title}
      </h3>
      <div className={styles.tableWrapper}>
        <table className={styles.table} aria-labelledby="courier-table-title">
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
            {rows.map(([courier, block]) => (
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
      </div>
    </section>
  );
}

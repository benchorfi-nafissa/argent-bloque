import { useId, useMemo, useState } from 'react';
import type { DerivedParcel } from '../../domain/types';
import fr from '../../i18n/fr';
import { formatDa, formatDays } from './formatters';
import styles from './SummaryScreen.module.css';

export type ParcelFilter =
  'all' | 'blocked' | 'late' | 'short_paid' | 'returned' | 'anomaly';

const PAGE_SIZE = 50;

const FILTERS: { id: ParcelFilter; label: string }[] = [
  { id: 'all', label: fr.summary.parcelsTable.filters.all },
  { id: 'blocked', label: fr.summary.parcelsTable.filters.blocked },
  { id: 'late', label: fr.summary.parcelsTable.filters.late },
  { id: 'short_paid', label: fr.summary.parcelsTable.filters.short_paid },
  { id: 'returned', label: fr.summary.parcelsTable.filters.returned },
  { id: 'anomaly', label: fr.summary.parcelsTable.filters.anomaly },
];

function matchesFilter(parcel: DerivedParcel, filter: ParcelFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'blocked':
      return (
        parcel.payoutState === 'waiting' ||
        parcel.payoutState === 'late' ||
        parcel.payoutState === 'unknown_date'
      );
    case 'late':
      return parcel.payoutState === 'late';
    case 'short_paid':
      return parcel.payoutState === 'short_paid';
    case 'returned':
      return parcel.status === 'returned';
    case 'anomaly':
      return parcel.anomalies.length > 0;
  }
}

function getParcelStateLabel(parcel: DerivedParcel): string {
  if (parcel.status === 'returned')
    return fr.summary.parcelsTable.returnedLabel;
  if (parcel.status === 'in_progress') {
    return fr.summary.parcelsTable.inProgressLabel;
  }
  return fr.summary.parcelsTable.states[parcel.payoutState];
}

function getParcelDetail(parcel: DerivedParcel): string {
  if (parcel.gap !== undefined && parcel.payoutState === 'short_paid') {
    return formatDa(parcel.gap);
  }
  if (parcel.daysWaiting !== undefined) {
    return formatDays(parcel.daysWaiting);
  }
  if (parcel.gap !== undefined) {
    return formatDa(parcel.gap);
  }
  return '—';
}

interface ParcelsTableProps {
  parcels: readonly DerivedParcel[];
}

export function ParcelsTable({ parcels }: ParcelsTableProps) {
  const searchId = useId();
  const [filter, setFilter] = useState<ParcelFilter>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = parcels.filter((parcel) => {
      if (!matchesFilter(parcel, filter)) return false;
      if (query && !parcel.trackingId.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const aLate = a.payoutState === 'late' ? 1 : 0;
      const bLate = b.payoutState === 'late' ? 1 : 0;
      if (aLate !== bLate) return bLate - aLate;

      const aDays = a.daysWaiting ?? -1;
      const bDays = b.daysWaiting ?? -1;
      if (aDays !== bDays) return bDays - aDays;

      return a.trackingId.localeCompare(b.trackingId);
    });
  }, [parcels, filter, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE),
  );
  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredAndSorted.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <section className={styles.section} aria-labelledby="parcels-table-title">
      <h3 id="parcels-table-title" className={styles.sectionTitle}>
        {fr.summary.parcelsTable.title} ({filteredAndSorted.length})
      </h3>

      <div className={styles.controlsRow}>
        <div
          className={styles.filterGroup}
          role="group"
          aria-label={fr.summary.parcelsTable.filtersAriaLabel}
        >
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                filter === item.id
                  ? styles.filterButtonActive
                  : styles.filterButton
              }
              aria-pressed={filter === item.id}
              onClick={() => {
                setFilter(item.id);
                setPage(1);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={styles.searchGroup}>
          <label htmlFor={searchId} className={styles.srOnly}>
            {fr.summary.parcelsTable.searchLabel}
          </label>
          <input
            id={searchId}
            type="search"
            className={styles.searchInput}
            placeholder={fr.summary.parcelsTable.searchPlaceholder}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {pageItems.length === 0 ? (
        <p className={styles.emptyNotice}>{fr.summary.parcelsTable.noMatch}</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table} aria-labelledby="parcels-table-title">
            <thead>
              <tr>
                <th scope="col">
                  {fr.summary.parcelsTable.columns.trackingId}
                </th>
                <th scope="col">{fr.summary.parcelsTable.columns.courier}</th>
                <th scope="col">{fr.summary.parcelsTable.columns.state}</th>
                <th scope="col">{fr.summary.parcelsTable.columns.expected}</th>
                <th scope="col">{fr.summary.parcelsTable.columns.detail}</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((parcel) => (
                <tr key={`${parcel.courier}-${parcel.trackingId}`}>
                  <th scope="row">{parcel.trackingId}</th>
                  <td>{parcel.courier}</td>
                  <td>{getParcelStateLabel(parcel)}</td>
                  <td>{formatDa(parcel.expectedAmount)}</td>
                  <td>{getParcelDetail(parcel)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            type="button"
            className={styles.secondaryButton}
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            {fr.summary.parcelsTable.prevPage}
          </button>
          <span className={styles.pageIndicator}>
            {fr.summary.parcelsTable.pageIndicator(currentPage, totalPages)}
          </span>
          <button
            type="button"
            className={styles.secondaryButton}
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            {fr.summary.parcelsTable.nextPage}
          </button>
        </div>
      )}
    </section>
  );
}

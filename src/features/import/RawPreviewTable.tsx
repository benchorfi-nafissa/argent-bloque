import { useId } from 'react';
import fr from '../../i18n/fr';
import type { RawTable } from '../../import';
import styles from './ImportScreen.module.css';

interface RawPreviewTableProps {
  table: RawTable;
  headerRow: number;
  maxHeaderRow: number;
  onHeaderRowChange: (nextHeaderRow: number) => void;
}

const PREVIEW_LIMIT = 10;

export function RawPreviewTable({
  table,
  headerRow,
  maxHeaderRow,
  onHeaderRowChange,
}: RawPreviewTableProps) {
  const headerInputId = useId();
  const previewRows = table.rows.slice(0, PREVIEW_LIMIT);

  return (
    <section
      className={styles.previewSection}
      aria-label={fr.import.previewTitle}
    >
      <div className={styles.previewHeader}>
        <div>
          <h3 className={styles.previewTitle}>{fr.import.previewTitle}</h3>
          <p className={styles.previewMeta}>
            {fr.import.previewMeta(table.rows.length, previewRows.length)}
          </p>
        </div>
        <div className={styles.headerRowControl}>
          <label htmlFor={headerInputId} className={styles.label}>
            {fr.import.headerRowLabel}
          </label>
          <input
            id={headerInputId}
            type="number"
            min={1}
            max={Math.max(1, maxHeaderRow)}
            className={styles.numberInput}
            value={headerRow}
            onChange={(event) => {
              const parsed = Number.parseInt(event.target.value, 10);
              if (!Number.isNaN(parsed)) {
                onHeaderRowChange(parsed);
              }
            }}
          />
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              {table.headers.map((header, colIndex) => (
                <th key={`${colIndex}-${header}`}>
                  {header || fr.import.fallbackColumn(colIndex + 1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {table.headers.map((_, colIndex) => (
                  <td key={colIndex}>{row[colIndex] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import { useId } from 'react';
import fr from '../../i18n/fr';
import type { ColumnFieldConfig } from './columnFields';
import { buildColumnPreview } from './columnFields';
import styles from './ColumnMappingScreen.module.css';

interface FieldMappingRowProps {
  field: ColumnFieldConfig;
  headers: string[];
  rows: string[][];
  selectedIndex: number | undefined;
  onChange: (nextIndex: number | undefined) => void;
}

export function FieldMappingRow({
  field,
  headers,
  rows,
  selectedIndex,
  onChange,
}: FieldMappingRowProps) {
  const selectId = useId();
  const preview = buildColumnPreview(rows, selectedIndex, field.kind);

  return (
    <div className={styles.fieldCard}>
      <div className={styles.fieldHeader}>
        <label htmlFor={selectId} className={styles.label}>
          {field.label}
          {field.required ? ' *' : ''}
        </label>
        <span
          className={
            field.required ? styles.badgeRequired : styles.badgeOptional
          }
        >
          {field.required ? fr.columns.requiredTag : fr.columns.optionalTag}
        </span>
      </div>

      <p className={styles.example}>
        {fr.columns.examplePrefix} {field.example}
      </p>

      <select
        id={selectId}
        className={styles.select}
        value={selectedIndex !== undefined ? String(selectedIndex) : ''}
        onChange={(event) => {
          const val = event.target.value;
          onChange(val === '' ? undefined : Number.parseInt(val, 10));
        }}
      >
        <option value="">{fr.columns.noneOption}</option>
        {headers.map((header, index) => (
          <option key={`${index}-${header}`} value={String(index)}>
            {header || fr.columns.fallbackColumn(index + 1)}
          </option>
        ))}
      </select>

      {selectedIndex !== undefined && (
        <div className={styles.previewBox}>
          {preview.samples.length === 0 ? (
            <span className={styles.emptyPreview}>
              {fr.columns.emptyPreview}
            </span>
          ) : (
            <ul className={styles.sampleList}>
              {preview.samples.map((sample, idx) => (
                <li
                  key={idx}
                  className={
                    sample.unparseable
                      ? styles.sampleItemInvalid
                      : styles.sampleItem
                  }
                >
                  <span className={styles.rawValue}>{sample.raw}</span>
                  {(field.kind === 'amount' || field.kind === 'date') && (
                    <span className={styles.parsedValue}>
                      {sample.unparseable
                        ? fr.columns.unparseableLabel
                        : `${fr.columns.parsedLabel} ${sample.parsed}`}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}

          {preview.unparseableCount > 0 && (
            <p className={styles.unparseableCount} role="status">
              {fr.columns.unparseableCount(preview.unparseableCount)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

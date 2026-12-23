import { useMemo, useState } from 'react';
import { useAppState } from '../../app/useAppState';
import type { ColumnMapping, Dataset } from '../../domain/types';
import fr from '../../i18n/fr';
import { suggestColumns, type MappingField } from '../../mapping';
import {
  COLUMN_FIELDS,
  hasDuplicateColumns,
  isValidColumnMapping,
} from './columnFields';
import styles from './ColumnMappingScreen.module.css';
import { FieldMappingRow } from './FieldMappingRow';

interface ColumnMappingScreenProps {
  dataset: Dataset;
  onBack?: () => void;
  onContinue?: () => void;
}

export function ColumnMappingScreen({
  dataset,
  onBack,
  onContinue,
}: ColumnMappingScreenProps) {
  const { dispatch } = useAppState();
  const headers = useMemo(() => dataset.raw?.headers ?? [], [dataset.raw]);
  const rows = useMemo(() => dataset.raw?.rows ?? [], [dataset.raw]);

  const [mapping, setMapping] = useState<Partial<ColumnMapping>>(
    () => dataset.columnMapping ?? suggestColumns(headers),
  );

  const duplicateWarning = hasDuplicateColumns(mapping);
  const canContinue = isValidColumnMapping(mapping);

  function handleFieldChange(
    field: MappingField,
    nextIndex: number | undefined,
  ) {
    setMapping((prev) => {
      const next = { ...prev };
      if (nextIndex === undefined) {
        delete next[field];
      } else {
        next[field] = nextIndex;
      }
      return next;
    });
  }

  function handleContinue() {
    if (!isValidColumnMapping(mapping)) return;
    dispatch({
      type: 'SET_COLUMN_MAPPING',
      payload: {
        id: dataset.id,
        columnMapping: mapping,
      },
    });
    onContinue?.();
  }

  return (
    <section className={styles.container} aria-labelledby="columns-title">
      <header className={styles.header}>
        <h2 id="columns-title" className={styles.title}>
          {fr.columns.title}
        </h2>
        <p className={styles.subtitle}>
          {fr.columns.subtitle} ({dataset.courier} — {dataset.sourceName})
        </p>
      </header>

      <div className={styles.fieldsList}>
        {COLUMN_FIELDS.map((field) => (
          <FieldMappingRow
            key={field.key}
            field={field}
            headers={headers}
            rows={rows}
            selectedIndex={mapping[field.key]}
            onChange={(nextIndex) => handleFieldChange(field.key, nextIndex)}
          />
        ))}
      </div>

      {duplicateWarning && (
        <div role="alert" className={styles.warningBox}>
          {fr.columns.duplicateColumnWarning}
        </div>
      )}

      <div className={styles.actions}>
        {onBack && (
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onBack}
          >
            {fr.columns.backButton}
          </button>
        )}
        <button
          type="button"
          className={styles.primaryButton}
          disabled={!canContinue}
          onClick={handleContinue}
        >
          {fr.columns.continueButton}
        </button>
      </div>
    </section>
  );
}

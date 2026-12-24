import { useState } from 'react';
import { useAppState } from '../../app/useAppState';
import fr from '../../i18n/fr';
import {
  buildRawTableFromText,
  importCsvFile,
  readTextFile,
  type RawTable,
} from '../../import';
import { CourierPicker } from './CourierPicker';
import { DatasetList } from './DatasetList';
import { DropZone } from './DropZone';
import styles from './ImportScreen.module.css';
import {
  MAX_IMPORT_ROWS,
  getImportErrorMessage,
  isUnsupportedFile,
  resolveCourierName,
  type CourierOption,
} from './importValidation';
import { PasteBox } from './PasteBox';
import { RawPreviewTable } from './RawPreviewTable';

interface ImportScreenProps {
  onContinue?: () => void;
  onTryDemo?: () => void;
}

interface LoadedSource {
  text: string;
  sourceName: string;
  table: RawTable;
  headerRow: number;
  totalNonEmptyRows: number;
}

export function ImportScreen({ onContinue, onTryDemo }: ImportScreenProps) {
  const { dispatch } = useAppState();
  const [selectedCourier, setSelectedCourier] = useState<CourierOption | ''>(
    '',
  );
  const [customCourier, setCustomCourier] = useState('');
  const [loaded, setLoaded] = useState<LoadedSource | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const courierName = resolveCourierName(selectedCourier, customCourier);
  const canContinue = loaded !== null && courierName.length > 0;

  function applyLoadedText(
    text: string,
    sourceName: string,
    forcedHeaderRow?: number,
  ) {
    const result = buildRawTableFromText(
      text,
      sourceName,
      forcedHeaderRow !== undefined
        ? { headerRow: forcedHeaderRow }
        : undefined,
    );

    if (result.table.rows.length > MAX_IMPORT_ROWS) {
      setLoaded(null);
      setErrorMessage(fr.import.errors.tooManyRows);
      return;
    }

    setErrorMessage(null);
    setLoaded({
      text,
      sourceName,
      table: result.table,
      headerRow: result.headerRow,
      totalNonEmptyRows: result.headerRow + result.table.rows.length,
    });
  }

  async function handleFileSelected(file: File) {
    if (isUnsupportedFile(file.name)) {
      setLoaded(null);
      setErrorMessage(fr.import.errors.unsupportedType);
      return;
    }

    try {
      const [{ text }, result] = await Promise.all([
        readTextFile(file),
        importCsvFile(file),
      ]);

      if (result.table.rows.length > MAX_IMPORT_ROWS) {
        setLoaded(null);
        setErrorMessage(fr.import.errors.tooManyRows);
        return;
      }

      setErrorMessage(null);
      setLoaded({
        text,
        sourceName: file.name,
        table: result.table,
        headerRow: result.headerRow,
        totalNonEmptyRows: result.headerRow + result.table.rows.length,
      });
    } catch (error) {
      setLoaded(null);
      setErrorMessage(getImportErrorMessage(error));
    }
  }

  function handlePasteSubmit(text: string) {
    try {
      applyLoadedText(text, 'collage');
    } catch (error) {
      setLoaded(null);
      setErrorMessage(getImportErrorMessage(error));
    }
  }

  function handleHeaderRowChange(nextHeaderRow: number) {
    if (!loaded) return;
    try {
      applyLoadedText(loaded.text, loaded.sourceName, nextHeaderRow);
    } catch (error) {
      setErrorMessage(getImportErrorMessage(error));
    }
  }

  function handleContinue() {
    if (!loaded || courierName.length === 0) return;
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dataset-${Date.now()}`;

    dispatch({
      type: 'ADD_DATASET',
      payload: {
        id,
        courier: courierName,
        sourceName: loaded.sourceName,
        raw: loaded.table,
      },
    });
    onContinue?.();
  }

  return (
    <section className={styles.container} aria-labelledby="import-title">
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <h2 id="import-title" className={styles.title}>
            {fr.import.title}
          </h2>
          {onTryDemo && (
            <button
              type="button"
              className={styles.demoButton}
              onClick={onTryDemo}
            >
              {fr.demo.tryButton}
            </button>
          )}
        </div>
        <p className={styles.subtitle}>{fr.import.subtitle}</p>
      </header>

      <DatasetList />

      <DropZone onFileSelected={handleFileSelected} />

      <PasteBox onPasteSubmit={handlePasteSubmit} />

      {errorMessage && (
        <div role="alert" className={styles.errorBox}>
          {errorMessage}
        </div>
      )}

      {loaded && (
        <RawPreviewTable
          table={loaded.table}
          headerRow={loaded.headerRow}
          maxHeaderRow={loaded.totalNonEmptyRows}
          onHeaderRowChange={handleHeaderRowChange}
        />
      )}

      <CourierPicker
        selected={selectedCourier}
        customName={customCourier}
        onSelectChange={setSelectedCourier}
        onCustomNameChange={setCustomCourier}
      />

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primaryButton}
          disabled={!canContinue}
          onClick={handleContinue}
        >
          {fr.import.continueButton}
        </button>
      </div>
    </section>
  );
}

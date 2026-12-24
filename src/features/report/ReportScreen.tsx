import { useId, useMemo, useRef, useState } from 'react';
import {
  selectDerived,
  selectIssues,
  selectParcels,
  selectSummary,
} from '../../app/selectors';
import { useAppState } from '../../app/useAppState';
import fr from '../../i18n/fr';
import { PrintReport } from '../../report/PrintReport';
import { toText } from '../../report/toText';
import styles from './ReportScreen.module.css';

interface ReportScreenProps {
  onBack: () => void;
}

export function ReportScreen({ onBack }: ReportScreenProps) {
  const { state } = useAppState();
  const textAreaId = useId();
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'fallback'>(
    'idle',
  );

  const { parcels, duplicateIssues } = useMemo(
    () => selectParcels(state.datasets),
    [state.datasets],
  );
  const rawIssues = useMemo(
    () => selectIssues(state.datasets),
    [state.datasets],
  );
  const allIssues = useMemo(
    () => [...rawIssues, ...duplicateIssues],
    [rawIssues, duplicateIssues],
  );
  const derived = useMemo(
    () => selectDerived(parcels, state.settings, state.today),
    [parcels, state.settings, state.today],
  );
  const summary = useMemo(
    () => selectSummary(derived, allIssues),
    [derived, allIssues],
  );

  const shareText = useMemo(
    () => toText(summary, state.today),
    [summary, state.today],
  );

  async function handleCopy() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(shareText);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('fallback');
      textAreaRef.current?.focus();
      textAreaRef.current?.select();
    }
  }

  return (
    <section className={styles.container} aria-labelledby="report-title">
      <div className={`${styles.controls} no-print`}>
        <div className={styles.topBar}>
          <h2 id="report-title" className={styles.title}>
            {fr.report.title}
          </h2>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onBack}
          >
            {fr.report.backButton}
          </button>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => window.print()}
          >
            {fr.report.printButton}
          </button>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleCopy}
          >
            {fr.report.copyButton}
          </button>
        </div>

        {copyStatus === 'copied' && (
          <p role="status" className={styles.successBox}>
            {fr.report.copiedSuccess}
          </p>
        )}

        {copyStatus === 'fallback' && (
          <p role="alert" className={styles.warningBox}>
            {fr.report.copyFallbackNotice}
          </p>
        )}

        <div className={styles.textBoxGroup}>
          <label htmlFor={textAreaId} className={styles.label}>
            {fr.report.textPreviewLabel}
          </label>
          <textarea
            id={textAreaId}
            ref={textAreaRef}
            readOnly
            rows={12}
            className={styles.textarea}
            value={shareText}
          />
        </div>
      </div>

      <PrintReport
        summary={summary}
        derivedParcels={derived}
        settings={state.settings}
        today={state.today}
      />
    </section>
  );
}

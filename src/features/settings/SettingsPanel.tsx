import { useId, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  isValidNormalDelay,
  isValidReturnFeePct,
  isValidToleranceDa,
} from '../../app/settingsStorage';
import { useAppState } from '../../app/useAppState';
import fr from '../../i18n/fr';
import styles from './SettingsPanel.module.css';

export function SettingsPanel() {
  const { state, dispatch } = useAppState();
  const { settings } = state;

  const delayId = useId();
  const feesId = useId();
  const returnPctId = useId();
  const toleranceId = useId();

  const [delayInput, setDelayInput] = useState(
    String(settings.normalDelayDays),
  );
  const [returnPctInput, setReturnPctInput] = useState(
    String(settings.returnFeePct),
  );
  const [toleranceInput, setToleranceInput] = useState(
    String(settings.toleranceDa),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleDelayChange(rawValue: string) {
    setDelayInput(rawValue);
    const parsed = Number(rawValue);
    if (rawValue.trim() === '' || !isValidNormalDelay(parsed)) {
      setErrorMessage(fr.settings.errors.normalDelayRange);
      return;
    }
    setErrorMessage(null);
    dispatch({ type: 'SET_SETTINGS', payload: { normalDelayDays: parsed } });
  }

  function handleReturnPctChange(rawValue: string) {
    setReturnPctInput(rawValue);
    const parsed = Number(rawValue);
    if (rawValue.trim() === '' || !isValidReturnFeePct(parsed)) {
      setErrorMessage(fr.settings.errors.returnFeeRange);
      return;
    }
    setErrorMessage(null);
    dispatch({ type: 'SET_SETTINGS', payload: { returnFeePct: parsed } });
  }

  function handleToleranceChange(rawValue: string) {
    setToleranceInput(rawValue);
    const parsed = Number(rawValue);
    if (rawValue.trim() === '' || !isValidToleranceDa(parsed)) {
      setErrorMessage(fr.settings.errors.toleranceRange);
      return;
    }
    setErrorMessage(null);
    dispatch({ type: 'SET_SETTINGS', payload: { toleranceDa: parsed } });
  }

  function handleReset() {
    setDelayInput(String(DEFAULT_SETTINGS.normalDelayDays));
    setReturnPctInput(String(DEFAULT_SETTINGS.returnFeePct));
    setToleranceInput(String(DEFAULT_SETTINGS.toleranceDa));
    setErrorMessage(null);
    dispatch({ type: 'SET_SETTINGS', payload: { ...DEFAULT_SETTINGS } });
  }

  return (
    <section className={styles.panel} aria-labelledby="settings-title">
      <div className={styles.header}>
        <h2 id="settings-title" className={styles.title}>
          {fr.settings.title}
        </h2>
        <button
          type="button"
          className={styles.resetButton}
          onClick={handleReset}
        >
          {fr.settings.resetButton}
        </button>
      </div>

      {errorMessage && (
        <div role="alert" className={styles.errorBox}>
          {errorMessage}
        </div>
      )}

      <div className={styles.grid}>
        <div className={styles.fieldGroup}>
          <label htmlFor={delayId} className={styles.label}>
            {fr.settings.normalDelayLabel}
          </label>
          <input
            id={delayId}
            type="number"
            min={0}
            max={60}
            step={1}
            className={styles.input}
            value={delayInput}
            onChange={(event) => handleDelayChange(event.target.value)}
          />
          <p className={styles.help}>{fr.settings.normalDelayHelp}</p>
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor={feesId} className={styles.label}>
            {fr.settings.feesDeductedLabel}
          </label>
          <select
            id={feesId}
            className={styles.select}
            value={settings.feesDeducted ? 'yes' : 'no'}
            onChange={(event) =>
              dispatch({
                type: 'SET_SETTINGS',
                payload: { feesDeducted: event.target.value === 'yes' },
              })
            }
          >
            <option value="yes">{fr.settings.feesDeductedYes}</option>
            <option value="no">{fr.settings.feesDeductedNo}</option>
          </select>
          <p className={styles.help}>{fr.settings.feesDeductedHelp}</p>
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor={returnPctId} className={styles.label}>
            {fr.settings.returnFeePctLabel}
          </label>
          <input
            id={returnPctId}
            type="number"
            min={0}
            max={200}
            className={styles.input}
            value={returnPctInput}
            onChange={(event) => handleReturnPctChange(event.target.value)}
          />
          <p className={styles.help}>{fr.settings.returnFeePctHelp}</p>
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor={toleranceId} className={styles.label}>
            {fr.settings.toleranceDaLabel}
          </label>
          <input
            id={toleranceId}
            type="number"
            min={0}
            className={styles.input}
            value={toleranceInput}
            onChange={(event) => handleToleranceChange(event.target.value)}
          />
          <p className={styles.help}>{fr.settings.toleranceDaHelp}</p>
        </div>
      </div>
    </section>
  );
}

import { useId } from 'react';
import fr from '../../i18n/fr';
import { COURIER_OPTIONS, type CourierOption } from './importValidation';
import styles from './ImportScreen.module.css';

interface CourierPickerProps {
  selected: CourierOption | '';
  customName: string;
  onSelectChange: (value: CourierOption | '') => void;
  onCustomNameChange: (value: string) => void;
}

export function CourierPicker({
  selected,
  customName,
  onSelectChange,
  onCustomNameChange,
}: CourierPickerProps) {
  const selectId = useId();
  const customId = useId();

  return (
    <div className={styles.courierBox}>
      <div className={styles.fieldGroup}>
        <label htmlFor={selectId} className={styles.label}>
          {fr.import.courierLabel} *
        </label>
        <select
          id={selectId}
          className={styles.select}
          value={selected}
          onChange={(event) =>
            onSelectChange(event.target.value as CourierOption | '')
          }
        >
          <option value="">{fr.import.courierPlaceholder}</option>
          {COURIER_OPTIONS.map((courier) => (
            <option key={courier} value={courier}>
              {courier}
            </option>
          ))}
        </select>
      </div>

      {selected === 'Autre' && (
        <div className={styles.fieldGroup}>
          <label htmlFor={customId} className={styles.label}>
            {fr.import.courierCustomLabel} *
          </label>
          <input
            id={customId}
            type="text"
            className={styles.input}
            placeholder={fr.import.courierCustomPlaceholder}
            value={customName}
            onChange={(event) => onCustomNameChange(event.target.value)}
          />
        </div>
      )}
    </div>
  );
}

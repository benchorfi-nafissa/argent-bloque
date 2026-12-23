import { useId, useState } from 'react';
import fr from '../../i18n/fr';
import styles from './ImportScreen.module.css';

interface PasteBoxProps {
  onPasteSubmit: (text: string) => void;
}

export function PasteBox({ onPasteSubmit }: PasteBoxProps) {
  const textareaId = useId();
  const [text, setText] = useState('');

  return (
    <div className={styles.fieldGroup}>
      <label htmlFor={textareaId} className={styles.label}>
        {fr.import.pasteLabel}
      </label>
      <textarea
        id={textareaId}
        rows={4}
        className={styles.textarea}
        placeholder={fr.import.pastePlaceholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => onPasteSubmit(text)}
        >
          {fr.import.pasteButton}
        </button>
      </div>
    </div>
  );
}

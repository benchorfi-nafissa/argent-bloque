import fr from '../../i18n/fr';
import styles from './PrivacyScreen.module.css';

interface PrivacyScreenProps {
  onBack: () => void;
}

export function PrivacyScreen({ onBack }: PrivacyScreenProps) {
  return (
    <section className={styles.container} aria-labelledby="privacy-title">
      <div className={styles.topBar}>
        <h2 id="privacy-title" className={styles.title}>
          {fr.privacy.title}
        </h2>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onBack}
        >
          {fr.privacy.backButton}
        </button>
      </div>

      <article className={styles.card}>
        <h3 className={styles.cardTitle}>{fr.privacy.readTitle}</h3>
        <ul className={styles.list}>
          {fr.privacy.readItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </article>

      <article className={styles.card}>
        <h3 className={styles.cardTitle}>{fr.privacy.notKeptTitle}</h3>
        <ul className={styles.list}>
          {fr.privacy.notKeptItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </article>

      <article className={styles.card}>
        <h3 className={styles.cardTitle}>{fr.privacy.verifyTitle}</h3>
        <ul className={styles.list}>
          {fr.privacy.verifyItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </article>
    </section>
  );
}

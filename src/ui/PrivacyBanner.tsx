import fr from '../i18n/fr';
import styles from './PrivacyBanner.module.css';

export function PrivacyBanner() {
  return (
    <aside className={`${styles.banner} no-print`} aria-label="Confidentialité">
      <span aria-hidden="true">🔒</span>
      <span>{fr.privacyNotice}</span>
    </aside>
  );
}

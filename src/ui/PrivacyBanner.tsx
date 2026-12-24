import fr from '../i18n/fr';
import styles from './PrivacyBanner.module.css';

interface PrivacyBannerProps {
  onOpenPrivacy?: () => void;
}

export function PrivacyBanner({ onOpenPrivacy }: PrivacyBannerProps) {
  return (
    <aside className={`${styles.banner} no-print`} aria-label="Confidentialité">
      <span aria-hidden="true">🔒</span>
      <span>{fr.privacyNotice}</span>
      {onOpenPrivacy && (
        <button
          type="button"
          className={styles.linkButton}
          onClick={onOpenPrivacy}
        >
          {fr.privacy.bannerLink}
        </button>
      )}
    </aside>
  );
}

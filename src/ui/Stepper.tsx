import fr from '../i18n/fr';
import styles from './Stepper.module.css';

export type StepId = 'import' | 'columns' | 'statuses' | 'summary' | 'report';

interface StepperProps {
  currentStep: StepId;
  canAccessColumns: boolean;
  canAccessStatuses: boolean;
  canAccessSummary: boolean;
  onSelectStep: (step: StepId) => void;
}

const STEPS: readonly StepId[] = [
  'import',
  'columns',
  'statuses',
  'summary',
  'report',
];

export function Stepper({
  currentStep,
  canAccessColumns,
  canAccessStatuses,
  canAccessSummary,
  onSelectStep,
}: StepperProps) {
  function isStepEnabled(step: StepId): boolean {
    switch (step) {
      case 'import':
        return true;
      case 'columns':
        return canAccessColumns;
      case 'statuses':
        return canAccessStatuses;
      case 'summary':
      case 'report':
        return canAccessSummary;
    }
  }

  return (
    <nav className={`${styles.nav} no-print`} aria-label={fr.stepper.ariaLabel}>
      <ol className={styles.list}>
        {STEPS.map((step, index) => {
          const active = step === currentStep;
          const enabled = isStepEnabled(step);
          return (
            <li key={step} className={styles.item}>
              <button
                type="button"
                className={active ? styles.stepButtonActive : styles.stepButton}
                aria-current={active ? 'step' : undefined}
                disabled={!enabled}
                onClick={() => onSelectStep(step)}
              >
                <span className={styles.stepNumber}>{index + 1}.</span>{' '}
                {fr.stepper.steps[step]}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

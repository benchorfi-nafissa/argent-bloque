import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import fr from '../i18n/fr';
import { ErrorBoundary } from './ErrorBoundary';
import { Stepper } from './Stepper';

function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Crash volontaire');
  }
  return <p>Tout va bien</p>;
}

describe('T14 — ErrorBoundary & Stepper', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('ErrorBoundary affiche l’écran français et Recommencer réinitialise', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onResetSpy = vi.fn();

    function Harness() {
      const [shouldThrow, setShouldThrow] = useState(true);
      return (
        <ErrorBoundary
          onReset={() => {
            onResetSpy();
            setShouldThrow(false);
          }}
        >
          <Bomb shouldThrow={shouldThrow} />
        </ErrorBoundary>
      );
    }

    render(<Harness />);

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText(fr.errorBoundary.title)).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: fr.errorBoundary.restartButton }),
    );
    expect(onResetSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Tout va bien')).toBeTruthy();
  });

  it('Stepper marque l’étape courante avec aria-current et désactive les étapes inaccessibles', () => {
    const onSelect = vi.fn();
    render(
      <Stepper
        currentStep="columns"
        canAccessColumns={true}
        canAccessStatuses={false}
        canAccessSummary={false}
        onSelectStep={onSelect}
      />,
    );

    const columnsBtn = screen.getByRole('button', {
      name: /Colonnes/,
    }) as HTMLButtonElement;
    const statusesBtn = screen.getByRole('button', {
      name: /Statuts/,
    }) as HTMLButtonElement;
    const summaryBtn = screen.getByRole('button', {
      name: /Résumé/,
    }) as HTMLButtonElement;

    expect(columnsBtn.getAttribute('aria-current')).toBe('step');
    expect(statusesBtn.disabled).toBe(true);
    expect(summaryBtn.disabled).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: /Fichiers/ }));
    expect(onSelect).toHaveBeenCalledWith('import');
  });
});

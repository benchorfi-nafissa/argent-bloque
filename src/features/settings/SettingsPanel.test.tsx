import { readFileSync } from 'node:fs';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { AppProvider } from '../../app/AppContext';
import { SETTINGS_STORAGE_KEY } from '../../app/settingsStorage';
import fr from '../../i18n/fr';
import { SettingsPanel } from './SettingsPanel';

describe('T09 — SettingsPanel', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
    window.history.replaceState({}, '', '/');
  });

  it('refuse les valeurs hors limites avec un message d’erreur', () => {
    render(
      <AppProvider today="2026-12-15">
        <SettingsPanel />
      </AppProvider>,
    );

    const delayInput = screen.getByLabelText(fr.settings.normalDelayLabel);
    fireEvent.change(delayInput, { target: { value: '61' } });
    expect(screen.getByRole('alert').textContent).toBe(
      fr.settings.errors.normalDelayRange,
    );

    const returnPctInput = screen.getByLabelText(fr.settings.returnFeePctLabel);
    fireEvent.change(returnPctInput, { target: { value: '201' } });
    expect(screen.getByRole('alert').textContent).toBe(
      fr.settings.errors.returnFeeRange,
    );

    const toleranceInput = screen.getByLabelText(fr.settings.toleranceDaLabel);
    fireEvent.change(toleranceInput, { target: { value: '-1' } });
    expect(screen.getByRole('alert').textContent).toBe(
      fr.settings.errors.toleranceRange,
    );
  });

  it('persiste les réglages au rechargement et remet les valeurs par défaut', () => {
    const first = render(
      <AppProvider today="2026-12-15">
        <SettingsPanel />
      </AppProvider>,
    );

    fireEvent.change(screen.getByLabelText(fr.settings.normalDelayLabel), {
      target: { value: '14' },
    });
    expect(
      JSON.parse(window.localStorage.getItem(SETTINGS_STORAGE_KEY) ?? '{}')
        .normalDelayDays,
    ).toBe(14);

    first.unmount();

    render(
      <AppProvider today="2026-12-15">
        <SettingsPanel />
      </AppProvider>,
    );
    expect(
      (screen.getByLabelText(fr.settings.normalDelayLabel) as HTMLInputElement)
        .value,
    ).toBe('14');

    fireEvent.click(
      screen.getByRole('button', { name: fr.settings.resetButton }),
    );
    expect(
      (screen.getByLabelText(fr.settings.normalDelayLabel) as HTMLInputElement)
        .value,
    ).toBe('7');
  });

  it('affiche le badge Date simulée, recalcule sans ré-import et ne stocke aucun colis dans localStorage', async () => {
    window.history.replaceState({}, '', '/?today=2026-12-15');
    const { container } = render(<App />);

    expect(
      screen.getByText(fr.settings.simulatedDateBadge('15/12/2026')),
    ).toBeTruthy();

    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const bytes = readFileSync('test-data/01_yalidine_fictif.csv');
    const file = new File([bytes], '01_yalidine_fictif.csv', {
      type: 'text/csv',
    });

    fireEvent.change(fileInput, { target: { files: [file] } });
    await waitFor(() => {
      expect(screen.getByText(fr.import.previewTitle)).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText(`${fr.import.courierLabel} *`), {
      target: { value: 'Yalidine' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: fr.import.continueButton }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: fr.columns.continueButton }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: fr.statuses.validateButton }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: fr.statuses.continueButton }),
    );

    // Avec délai 7 jours le 2026-12-15, YAL-0004 (2026-12-03) et YAL-0005 (2026-12-07) -> 2 en retard
    fireEvent.click(
      screen.getByRole('button', {
        name: fr.summary.parcelsTable.filters.late,
      }),
    );
    expect(screen.getByText('Détail des colis (2)')).toBeTruthy();

    // Seule la clé des réglages existe dans localStorage
    expect(Object.keys(window.localStorage)).toEqual([SETTINGS_STORAGE_KEY]);

    // Changer le délai à 14 jours recalcule sans ré-import -> 0 en retard
    fireEvent.click(
      screen.getByRole('button', { name: fr.settings.toggleButton }),
    );
    fireEvent.change(screen.getByLabelText(fr.settings.normalDelayLabel), {
      target: { value: '14' },
    });
    expect(screen.getByText('Détail des colis (0)')).toBeTruthy();
  });
});

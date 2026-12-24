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
import { SETTINGS_STORAGE_KEY } from '../../app/settingsStorage';
import fr from '../../i18n/fr';

describe('T13 — Page Confidentialité et stockage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('est accessible depuis le bandeau et revient à l’écran précédent', () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole('button', { name: fr.privacy.bannerLink }),
    );
    expect(
      screen.getByRole('heading', { name: fr.privacy.title }),
    ).toBeTruthy();
    expect(screen.getByText(fr.privacy.readTitle)).toBeTruthy();
    expect(screen.getByText(fr.privacy.notKeptTitle)).toBeTruthy();
    expect(screen.getByText(fr.privacy.verifyTitle)).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: fr.privacy.backButton }),
    );
    expect(screen.getByRole('heading', { name: fr.import.title })).toBeTruthy();
  });

  it('après un import complet, localStorage et sessionStorage ne contiennent aucun colis', async () => {
    const { container } = render(<App />);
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

    expect(Object.keys(window.localStorage)).toEqual([SETTINGS_STORAGE_KEY]);
    expect(window.sessionStorage.length).toBe(0);
  });
});

import { readFileSync } from 'node:fs';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../App';
import fr from '../i18n/fr';

function normalizeSpace(text: string | null): string {
  return (text ?? '').replace(/[\s\u00A0\u202F]+/g, ' ').trim();
}

describe('T15 — Mode démo', () => {
  afterEach(() => {
    cleanup();
  });

  it.each([
    '01_yalidine_fictif.csv',
    '02_zrexpress_fictif.csv',
    '03_maystro_fictif.csv',
  ])('%s dans src/demo/ est identique à test-data/', (filename) => {
    const demoBytes = readFileSync(`src/demo/${filename}`);
    const origBytes = readFileSync(`test-data/${filename}`);
    expect(demoBytes.equals(origBytes)).toBe(true);
  });

  it('un clic sur Essayer avec des données fictives affiche 21 550 DA bloqués au 15/12/2026', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: fr.demo.tryButton }));

    expect(
      screen.getByRole('heading', { name: fr.summary.title }),
    ).toBeTruthy();
    expect(screen.getByText(fr.demo.banner)).toBeTruthy();
    expect(
      screen.getByText(fr.settings.simulatedDateBadge('15/12/2026')),
    ).toBeTruthy();

    const bodyText = normalizeSpace(document.body.textContent);
    expect(bodyText).toContain('21 550 DA');
    expect(bodyText).toContain('15 600 DA');
    expect(bodyText).toContain('450 DA');
  });
});

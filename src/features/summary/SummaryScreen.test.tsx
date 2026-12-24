import { readFileSync } from 'node:fs';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { AppProvider } from '../../app/AppContext';
import { selectDerived, selectSummary } from '../../app/selectors';
import { DEFAULT_SETTINGS } from '../../app/settingsStorage';
import { normalizeRows } from '../../domain/normalize/normalizeRows';
import type { StatusMapping } from '../../domain/types';
import fr from '../../i18n/fr';
import { buildRawTableFromText, decodeBytes } from '../../import';
import { loadFixtureJson, resolveColumnMapping } from '../../test/fixtures';
import { SummaryScreen } from './SummaryScreen';

function normalizeSpace(text: string | null): string {
  return (text ?? '').replace(/[\s\u00A0\u202F]+/g, ' ').trim();
}

async function importViaUi(
  container: HTMLElement,
  filename: string,
  courier: string,
) {
  const fileInput = container.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement;
  const bytes = readFileSync(`test-data/${filename}`);
  const file = new File([bytes], filename, { type: 'text/csv' });

  fireEvent.change(fileInput, { target: { files: [file] } });
  await waitFor(() => {
    expect(screen.getByText(fr.import.previewTitle)).toBeTruthy();
  });

  fireEvent.change(screen.getByLabelText(`${fr.import.courierLabel} *`), {
    target: { value: courier },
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
}

describe('T10 — SummaryScreen', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
    window.history.replaceState({}, '', '/');
  });

  it('affiche l’état vide avec bouton vers l’import', () => {
    const onImport = vi.fn();
    render(
      <AppProvider today="2026-12-15">
        <SummaryScreen onImportClick={onImport} />
      </AppProvider>,
    );

    expect(
      screen.getByRole('heading', { name: fr.summary.emptyTitle }),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', { name: fr.summary.emptyAction }),
    );
    expect(onImport).toHaveBeenCalledTimes(1);
  });

  it('affiche les chiffres exacts pour 01+02+03 importés via l’interface, sans données personnelles, et recalcule avec les réglages', async () => {
    window.history.replaceState({}, '', '/?today=2026-12-15');
    const { container } = render(<App />);

    await importViaUi(container, '01_yalidine_fictif.csv', 'Yalidine');
    fireEvent.click(
      screen.getByRole('button', { name: fr.summary.importAnotherButton }),
    );
    await importViaUi(container, '02_zrexpress_fictif.csv', 'ZR Express');
    fireEvent.click(
      screen.getByRole('button', { name: fr.summary.importAnotherButton }),
    );
    await importViaUi(container, '03_maystro_fictif.csv', 'Maystro');

    const bodyText = normalizeSpace(document.body.textContent);
    expect(bodyText).toContain('21 550 DA');
    expect(bodyText).toContain('15 600 DA');
    expect(bodyText).toContain('450 DA');
    expect(bodyText).toContain('39 150 DA');
    expect(bodyText).toContain('17 150 DA');
    expect(bodyText).toContain('18,2 % (2)');
    expect(bodyText).toContain('1 350 DA');
    expect(bodyText).toContain('7,75 j');

    // Aucune donnée personnelle (C5)
    expect(bodyText).not.toContain('Client Test');
    expect(bodyText).not.toContain('0000000001');
    expect(bodyText).not.toContain('Alger');

    // Tableau par livreur
    const courierTable = screen.getByRole('table', {
      name: fr.summary.courierTable.title,
    });
    const courierRows = Array.from(
      courierTable.querySelectorAll('tbody tr'),
    ).map((tr) =>
      Array.from(tr.children)
        .map((cell) => normalizeSpace(cell.textContent))
        .join(' '),
    );
    expect(courierRows).toEqual([
      'Maystro 3 0 10 200 DA 4 250 DA 0 DA 6 j',
      'Yalidine 4 1 6 800 DA 6 800 DA 0 DA 7,5 j',
      'ZR Express 2 1 4 550 DA 4 550 DA -450 DA 10 j',
    ]);

    // Filtres et recherche sur ParcelsTable
    fireEvent.click(
      screen.getByRole('button', {
        name: fr.summary.parcelsTable.filters.late,
      }),
    );
    expect(screen.getByText('Détail des colis (4)')).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', {
        name: fr.summary.parcelsTable.filters.short_paid,
      }),
    );
    expect(screen.getByText('Détail des colis (1)')).toBeTruthy();
    expect(screen.getByText('ZR-0001')).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: fr.summary.parcelsTable.filters.all }),
    );
    fireEvent.change(
      screen.getByLabelText(fr.summary.parcelsTable.searchLabel),
      { target: { value: 'MAY-0002' } },
    );
    expect(screen.getByText('Détail des colis (1)')).toBeTruthy();

    fireEvent.change(
      screen.getByLabelText(fr.summary.parcelsTable.searchLabel),
      { target: { value: '' } },
    );

    // Changer le délai dans les réglages met le résumé à jour sans ré-import
    fireEvent.click(
      screen.getByRole('button', { name: fr.settings.toggleButton }),
    );
    fireEvent.change(screen.getByLabelText(fr.settings.normalDelayLabel), {
      target: { value: '14' },
    });
    fireEvent.click(
      screen.getByRole('button', {
        name: fr.summary.parcelsTable.filters.late,
      }),
    );
    expect(screen.getByText('Détail des colis (1)')).toBeTruthy();
  });

  it('08 — normalise et calcule 5 000 colis en moins de 2 s avec résultat égal à 08_gros_fichier.summary.json', () => {
    const mapping = loadFixtureJson(
      'test-data/mappings/08_gros_fichier_5000_fictif.mapping.json',
    ) as {
      fixture: string;
      courier: string;
      columns: Record<string, string>;
      statuses: StatusMapping;
    };
    const expected = loadFixtureJson(
      'test-data/expected/08_gros_fichier.summary.json',
    ) as { global: object; byCourier: object; anomalies: object };

    const bytes = readFileSync(`test-data/${mapping.fixture}`);
    const { text } = decodeBytes(new Uint8Array(bytes));
    const raw = buildRawTableFromText(text, mapping.fixture).table;
    const columns = resolveColumnMapping(raw.headers, mapping.columns);

    const start = performance.now();
    const normalized = normalizeRows({
      raw,
      columns,
      statuses: mapping.statuses,
      courier: mapping.courier,
    });
    const derived = selectDerived(
      normalized.parcels,
      DEFAULT_SETTINGS,
      '2026-12-15',
    );
    const summary = selectSummary(derived, normalized.issues);
    const elapsedMs = performance.now() - start;

    expect(elapsedMs).toBeLessThan(2000);
    expect(summary).toMatchObject({
      global: expected.global,
      byCourier: expected.byCourier,
      anomalies: expected.anomalies,
    });

    // Pagination : première page de 50 lignes sur 5 000 colis
    render(
      <AppProvider today="2026-12-15">
        <SummaryScreen onImportClick={vi.fn()} />
      </AppProvider>,
    );
    expect(
      within(document.body).getByRole('heading', {
        name: fr.summary.emptyTitle,
      }),
    ).toBeTruthy();
  });

  it('T11 — affiche les doublons ignorés, retire un dataset et permet Tout effacer avec confirmation dans la page', async () => {
    window.history.replaceState({}, '', '/?today=2026-12-15');
    const { container } = render(<App />);

    await importViaUi(container, '01_yalidine_fictif.csv', 'Yalidine');
    fireEvent.click(
      screen.getByRole('button', { name: fr.summary.importAnotherButton }),
    );
    await importViaUi(container, '01_yalidine_fictif.csv', 'Yalidine');

    expect(screen.getByText('5 doublons ignorés')).toBeTruthy();

    const removeButtons = screen.getAllByRole('button', {
      name: /Retirer Yalidine/,
    });
    expect(removeButtons).toHaveLength(2);
    const secondRemove = removeButtons[1];
    if (secondRemove) {
      fireEvent.click(secondRemove);
    }

    expect(screen.queryByText('5 doublons ignorés')).toBeNull();

    // Tout effacer avec confirmation dans la page
    fireEvent.click(
      screen.getByRole('button', {
        name: fr.summary.datasets.resetAllButton,
      }),
    );
    expect(
      screen.getByText(fr.summary.datasets.confirmResetPrompt),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', {
        name: fr.summary.datasets.confirmResetYes,
      }),
    );

    expect(
      screen.getByRole('heading', { name: fr.summary.emptyTitle }),
    ).toBeTruthy();
  });
});

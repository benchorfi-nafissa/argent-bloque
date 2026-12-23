import { readFileSync } from 'node:fs';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../../app/AppContext';
import { useAppState } from '../../app/useAppState';
import fr from '../../i18n/fr';
import { ImportScreen } from './ImportScreen';

function StateSpy() {
  const { state } = useAppState();
  return (
    <output data-testid="datasets-count">
      {state.datasets.length}:
      {state.datasets[0]
        ? `${state.datasets[0].stage}:${state.datasets[0].courier}:${state.datasets[0].raw?.rows.length}`
        : ''}
    </output>
  );
}

function renderImportScreen(onContinue = vi.fn()) {
  return {
    onContinue,
    ...render(
      <AppProvider today="2026-12-15">
        <ImportScreen onContinue={onContinue} />
        <StateSpy />
      </AppProvider>,
    ),
  };
}

describe('T05 — ImportScreen', () => {
  afterEach(() => {
    cleanup();
  });

  it('désactive Continuer tant qu’aucun livreur et aucun fichier ne sont fournis', () => {
    renderImportScreen();
    const button = screen.getByRole('button', {
      name: fr.import.continueButton,
    });
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });

  it('désactive Continuer si un tableau est collé sans livreur choisi', () => {
    renderImportScreen();
    const text = readFileSync('test-data/06_collage_fictif.txt', 'utf8');

    fireEvent.change(screen.getByLabelText(fr.import.pasteLabel), {
      target: { value: text },
    });
    fireEvent.click(
      screen.getByRole('button', { name: fr.import.pasteButton }),
    );

    expect(screen.getByText('4 lignes au total (4 affichées)')).toBeTruthy();
    const continueBtn = screen.getByRole('button', {
      name: fr.import.continueButton,
    }) as HTMLButtonElement;
    expect(continueBtn.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText(`${fr.import.courierLabel} *`), {
      target: { value: 'Yalidine' },
    });
    expect(continueBtn.disabled).toBe(false);
  });

  it('exige un nom libre quand Autre est sélectionné', () => {
    renderImportScreen();
    const text = readFileSync('test-data/06_collage_fictif.txt', 'utf8');

    fireEvent.change(screen.getByLabelText(fr.import.pasteLabel), {
      target: { value: text },
    });
    fireEvent.click(
      screen.getByRole('button', { name: fr.import.pasteButton }),
    );

    fireEvent.change(screen.getByLabelText(`${fr.import.courierLabel} *`), {
      target: { value: 'Autre' },
    });
    const continueBtn = screen.getByRole('button', {
      name: fr.import.continueButton,
    }) as HTMLButtonElement;
    expect(continueBtn.disabled).toBe(true);

    fireEvent.change(
      screen.getByLabelText(`${fr.import.courierCustomLabel} *`),
      { target: { value: 'Kazitour' } },
    );
    expect(continueBtn.disabled).toBe(false);
  });

  it('affiche le message prévu pour un .pdf et pour un fichier vide', async () => {
    const { container } = renderImportScreen();
    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;

    const pdfFile = new File(['%PDF-1.4'], 'bordereau.pdf', {
      type: 'application/pdf',
    });
    fireEvent.change(fileInput, { target: { files: [pdfFile] } });

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(fr.import.errors.unsupportedType);

    const emptyFile = new File([], 'vide.csv', { type: 'text/csv' });
    fireEvent.change(fileInput, { target: { files: [emptyFile] } });

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe(
        fr.import.errors.emptyFile,
      );
    });
  });

  it('affiche un aperçu limité à 10 lignes, permet de corriger l’en-tête et déclenche ADD_DATASET', async () => {
    const { container, onContinue } = renderImportScreen();
    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;

    const lines = [
      'Préambule,Info,Date',
      'suivi,statut,montant',
      ...Array.from({ length: 12 }, (_, i) => `TRK-${i + 1},livré,${1000 + i}`),
    ];
    const csvFile = new File([lines.join('\n')], 'export.csv', {
      type: 'text/csv',
    });
    fireEvent.change(fileInput, { target: { files: [csvFile] } });

    expect(
      await screen.findByText('13 lignes au total (10 affichées)'),
    ).toBeTruthy();

    fireEvent.change(screen.getByLabelText(fr.import.headerRowLabel), {
      target: { value: '2' },
    });
    expect(screen.getByText('12 lignes au total (10 affichées)')).toBeTruthy();

    fireEvent.change(screen.getByLabelText(`${fr.import.courierLabel} *`), {
      target: { value: 'Maystro' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: fr.import.continueButton }),
    );

    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('datasets-count').textContent).toBe(
      '1:imported:Maystro:12',
    );
  });

  it('supporte le glisser-déposer et la limite de 20 000 lignes', async () => {
    renderImportScreen();
    const dropZone = screen.getByRole('button', {
      name: fr.import.dropZoneLabel,
    });

    const tooBigRows = [
      'suivi,statut,montant',
      ...Array.from({ length: 20_001 }, (_, i) => `T-${i},livré,1000`),
    ].join('\n');
    const bigFile = new File([tooBigRows], 'trop-gros.csv', {
      type: 'text/csv',
    });

    fireEvent.drop(dropZone, {
      dataTransfer: { files: [bigFile] },
    });

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(fr.import.errors.tooManyRows);
  });
});

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../../app/AppContext';
import { useAppState } from '../../app/useAppState';
import type { Dataset } from '../../domain/types';
import fr from '../../i18n/fr';
import { ColumnMappingScreen } from './ColumnMappingScreen';

function StateSpy() {
  const { state } = useAppState();
  const ds = state.datasets[0];
  return (
    <output data-testid="mapping-state">
      {ds ? `${ds.stage}:${JSON.stringify(ds.columnMapping ?? {})}` : 'none'}
    </output>
  );
}

function makeDataset(headers: string[], rows: string[][]): Dataset {
  return {
    id: 'ds-1',
    courier: 'Autre',
    sourceName: 'test.csv',
    stage: 'imported',
    raw: {
      headers,
      rows,
      sourceName: 'test.csv',
    },
  };
}

function renderColumnsScreen(dataset: Dataset, onContinue = vi.fn()) {
  return {
    onContinue,
    ...render(
      <AppProvider today="2026-12-15">
        <ColumnMappingScreen dataset={dataset} onContinue={onContinue} />
        <StateSpy />
      </AppProvider>,
    ),
  };
}

describe('T06 — ColumnMappingScreen', () => {
  afterEach(() => {
    cleanup();
  });

  it('désactive Continuer tant que trackingId, status et codAmount ne sont pas associés', () => {
    const dataset = makeDataset(
      ['Col A', 'Col B', 'Col C'],
      [['TRK-1', 'Livré', '2500']],
    );
    const { onContinue } = renderColumnsScreen(dataset);

    const continueBtn = screen.getByRole('button', {
      name: fr.columns.continueButton,
    }) as HTMLButtonElement;
    expect(continueBtn.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText('N° de suivi *'), {
      target: { value: '0' },
    });
    fireEvent.change(screen.getByLabelText('Statut *'), {
      target: { value: '1' },
    });
    expect(continueBtn.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText('Montant à encaisser (COD) *'), {
      target: { value: '2' },
    });
    expect(continueBtn.disabled).toBe(false);

    fireEvent.click(continueBtn);
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('affiche les 3 premières valeurs, la lecture T02 et compte les valeurs illisibles', () => {
    const dataset = makeDataset(
      ['suivi', 'statut', 'montant', 'date_livraison'],
      [
        ['TRK-1', 'livré', '3 500 DA', '28/11/2026'],
        ['TRK-2', 'livré', 'invalide', 'pas-une-date'],
        ['TRK-3', 'livré', '4800', '01/12/2026'],
        ['TRK-4', 'livré', 'abc', '10/12/2026'],
      ],
    );
    renderColumnsScreen(dataset);

    expect(screen.getByText('Lu : 3500 DA')).toBeTruthy();
    expect(screen.getByText('Lu : 2026-11-28')).toBeTruthy();
    expect(screen.getByText('2 valeurs illisibles')).toBeTruthy();
    expect(screen.getByText('1 valeur illisible')).toBeTruthy();
    expect(screen.queryByText('TRK-4')).toBeNull();
  });

  it('avertit si une même colonne est associée à deux champs', () => {
    const dataset = makeDataset(
      ['suivi', 'statut', 'montant'],
      [['TRK-1', 'livré', '1500']],
    );
    renderColumnsScreen(dataset);

    fireEvent.change(screen.getByLabelText('Statut *'), {
      target: { value: '0' },
    });

    expect(screen.getByRole('alert').textContent).toBe(
      fr.columns.duplicateColumnWarning,
    );
  });
});

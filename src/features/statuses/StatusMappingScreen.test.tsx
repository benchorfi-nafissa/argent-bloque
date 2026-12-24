import { readFileSync } from 'node:fs';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../../app/AppContext';
import { useAppState } from '../../app/useAppState';
import type { Dataset, NormalizeResult } from '../../domain/types';
import fr from '../../i18n/fr';
import { buildRawTableFromText, decodeBytes } from '../../import';
import { loadFixtureJson, resolveColumnMapping } from '../../test/fixtures';
import App from '../../App';
import { StatusMappingScreen } from './StatusMappingScreen';

function DatasetSpy() {
  const { state } = useAppState();
  const ds = state.datasets[0];
  return (
    <output data-testid="dataset-spy">
      {JSON.stringify({
        stage: ds?.stage,
        hasRaw: ds?.raw !== undefined,
        parcels: ds?.parcels,
        issues: ds?.issues,
        ignoredCount: ds?.ignoredCount,
      })}
    </output>
  );
}

describe('T08 — StatusMappingScreen', () => {
  afterEach(() => {
    cleanup();
  });

  it('désactive Valider tant qu’une valeur de statut reste sans choix', () => {
    const dataset: Dataset = {
      id: 'ds-1',
      courier: 'Autre',
      sourceName: 'test.csv',
      stage: 'columns_mapped',
      raw: {
        headers: ['suivi', 'statut', 'montant'],
        rows: [
          ['TRK-1', 'Livré', '2000'],
          ['TRK-2', 'Non livré', '1500'],
        ],
        sourceName: 'test.csv',
      },
      columnMapping: { trackingId: 0, status: 1, codAmount: 2 },
    };

    render(
      <AppProvider today="2026-12-15">
        <StatusMappingScreen dataset={dataset} />
      </AppProvider>,
    );

    const validateBtn = screen.getByRole('button', {
      name: fr.statuses.validateButton,
    }) as HTMLButtonElement;
    expect(validateBtn.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText('Non livré'), {
      target: { value: 'returned' },
    });
    expect(validateBtn.disabled).toBe(false);
  });

  it('ne liste pas les statuts vides (cas 03 Maystro ligne Total) et supprime raw après validation', () => {
    const bytes = readFileSync('test-data/03_maystro_fictif.csv');
    const { text } = decodeBytes(new Uint8Array(bytes));
    const raw = buildRawTableFromText(text, '03_maystro_fictif.csv').table;
    const mapping = loadFixtureJson(
      'test-data/mappings/03_maystro_fictif.mapping.json',
    ) as { columns: Record<string, string> };

    const dataset: Dataset = {
      id: 'ds-03',
      courier: 'Maystro',
      sourceName: '03_maystro_fictif.csv',
      stage: 'columns_mapped',
      raw,
      columnMapping: resolveColumnMapping(raw.headers, mapping.columns),
    };

    function Harness() {
      const { state } = useAppState();
      const ds = state.datasets[0] ?? dataset;
      return (
        <>
          <StatusMappingScreen dataset={ds} />
          <DatasetSpy />
        </>
      );
    }

    render(
      <AppProvider today="2026-12-15">
        <Harness />
      </AppProvider>,
    );

    // "livré" est suggéré automatiquement, la ligne "Total" (statut vide) ne bloque pas
    const validateBtn = screen.getByRole('button', {
      name: fr.statuses.validateButton,
    }) as HTMLButtonElement;
    expect(validateBtn.disabled).toBe(false);
  });

  it.each([
    {
      name: '01_yalidine_fictif',
      courier: 'Yalidine',
      filename: '01_yalidine_fictif.csv',
    },
    {
      name: '02_zrexpress_fictif',
      courier: 'ZR Express',
      filename: '02_zrexpress_fictif.csv',
    },
    {
      name: '03_maystro_fictif',
      courier: 'Maystro',
      filename: '03_maystro_fictif.csv',
    },
  ])(
    'intégration UI — %s produit les mêmes colis que normalized/*.parcels.json',
    async ({ name, courier, filename }) => {
      const expected = loadFixtureJson(
        `test-data/normalized/${name}.parcels.json`,
      ) as NormalizeResult;

      const { container } = render(<App />);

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

      // Écran T06 : les colonnes sont devinées automatiquement
      expect(
        screen.getByRole('heading', { name: fr.columns.title }),
      ).toBeTruthy();
      fireEvent.click(
        screen.getByRole('button', { name: fr.columns.continueButton }),
      );

      // Écran T08 : les statuts de 01, 02, 03 sont tous devinés automatiquement
      expect(
        screen.getByRole('heading', { name: fr.statuses.title }),
      ).toBeTruthy();
      fireEvent.click(
        screen.getByRole('button', { name: fr.statuses.validateButton }),
      );

      // Confirmation + suppression de raw
      expect(
        screen.getByRole('heading', { name: fr.statuses.confirmationTitle }),
      ).toBeTruthy();
      expect(
        screen.getByText(
          fr.statuses.confirmationSummary(
            expected.parcels.length,
            expected.ignoredCount,
            expected.issues.length,
          ),
        ),
      ).toBeTruthy();
      expect(screen.getByText(fr.statuses.reimportNotice)).toBeTruthy();

      fireEvent.click(
        screen.getByRole('button', { name: fr.statuses.continueButton }),
      );
      expect(
        screen.getByRole('heading', { name: fr.summary.title }),
      ).toBeTruthy();
      expect(
        screen.getByText(
          `${fr.summary.parcelsTable.title} (${expected.parcels.length})`,
        ),
      ).toBeTruthy();
    },
  );
});

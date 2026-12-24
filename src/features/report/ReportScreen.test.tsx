import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../../app/AppContext';
import fr from '../../i18n/fr';
import { ReportScreen } from './ReportScreen';

describe('T12 — ReportScreen', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('copie le texte via navigator.clipboard ou affiche la zone sélectionnable en cas d’échec', async () => {
    const writeTextMock = vi.fn().mockRejectedValueOnce(new Error('Denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    render(
      <AppProvider today="2026-12-15">
        <ReportScreen onBack={vi.fn()} />
      </AppProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: fr.report.copyButton }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe(
        fr.report.copyFallbackNotice,
      );
    });

    const textarea = screen.getByLabelText(
      fr.report.textPreviewLabel,
    ) as HTMLTextAreaElement;
    expect(textarea.value).toContain('rapport du 15/12/2026');

    // Cas succès
    writeTextMock.mockResolvedValueOnce(undefined);
    fireEvent.click(screen.getByRole('button', { name: fr.report.copyButton }));

    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe(
        fr.report.copiedSuccess,
      );
    });
  });

  it('déclenche window.print() au clic sur Imprimer et affiche le pied de page', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    render(
      <AppProvider today="2026-12-15">
        <ReportScreen onBack={vi.fn()} />
      </AppProvider>,
    );

    fireEvent.click(
      screen.getByRole('button', { name: fr.report.printButton }),
    );
    expect(printSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText(fr.report.printFooter)).toBeTruthy();
  });
});

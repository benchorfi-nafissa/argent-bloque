import { describe, expect, it } from 'vitest';
import { selectDerived, selectSummary } from '../app/selectors';
import { DEFAULT_SETTINGS } from '../app/settingsStorage';
import type { Parcel } from '../domain/types';
import { loadFixtureJson } from '../test/fixtures';
import { toText } from './toText';

function normalizeSpaces(text: string): string {
  return text.replace(/[\u00A0\u202F]/g, ' ');
}

describe('T12 — toText', () => {
  it('reproduit le modèle exact pour 01+02+03 au 15/12/2026', () => {
    const p01 = (
      loadFixtureJson(
        'test-data/normalized/01_yalidine_fictif.parcels.json',
      ) as {
        parcels: Parcel[];
      }
    ).parcels;
    const p02 = (
      loadFixtureJson(
        'test-data/normalized/02_zrexpress_fictif.parcels.json',
      ) as {
        parcels: Parcel[];
      }
    ).parcels;
    const p03 = (
      loadFixtureJson(
        'test-data/normalized/03_maystro_fictif.parcels.json',
      ) as {
        parcels: Parcel[];
      }
    ).parcels;

    const derived = selectDerived(
      [...p01, ...p02, ...p03],
      DEFAULT_SETTINGS,
      '2026-12-15',
    );
    const summary = selectSummary(derived, []);

    const expected = [
      '📦 Argent bloqué — rapport du 15/12/2026',
      '',
      'Colis livrés : 9 · retournés : 2 (18,2 %)',
      'Attendu : 39 150 DA · déjà reçu : 17 150 DA',
      '',
      '🔴 Bloqué chez les livreurs : 21 550 DA',
      '   dont en retard : 15 600 DA (4 colis)',
      '🟠 Reçu en moins que prévu : 450 DA (1 colis)',
      '↩️ Coût des retours : 1 350 DA',
      '',
      'Par livreur (bloqué) : Maystro 10 200 DA · Yalidine 6 800 DA · ZR Express 4 550 DA',
      '',
      'Calculé dans mon navigateur, aucune donnée envoyée.',
    ].join('\n');

    expect(normalizeSpaces(toText(summary, '2026-12-15'))).toBe(expected);
  });

  it('omet la ligne Reçu en moins quand il n’y a aucun écart (cas 05)', () => {
    const p05 = (
      loadFixtureJson(
        'test-data/normalized/05_windows1252_fictif.parcels.json',
      ) as { parcels: Parcel[] }
    ).parcels;
    const derived = selectDerived(p05, DEFAULT_SETTINGS, '2026-12-15');
    const summary = selectSummary(derived, []);

    const text = toText(summary, '2026-12-15');
    expect(text).not.toContain('Reçu en moins');
    expect(text).toContain('rapport du 15/12/2026');
  });

  it('ne contient aucune donnée personnelle (cas 01)', () => {
    const p01 = (
      loadFixtureJson(
        'test-data/normalized/01_yalidine_fictif.parcels.json',
      ) as {
        parcels: Parcel[];
      }
    ).parcels;
    const derived = selectDerived(p01, DEFAULT_SETTINGS, '2026-12-15');
    const summary = selectSummary(derived, []);

    const text = toText(summary, '2026-12-15');
    expect(text).not.toContain('Client Test');
    expect(text).not.toContain('0000000001');
  });
});

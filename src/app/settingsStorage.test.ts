import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  loadSettings,
  saveSettings,
} from './settingsStorage';
import { formatDateFr, resolveToday } from './today';

describe('T09 — settingsStorage & resolveToday', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('sauvegarde et recharge les réglages depuis localStorage', () => {
    const custom = {
      normalDelayDays: 14,
      feesDeducted: false,
      returnFeePct: 50,
      toleranceDa: 100,
    };
    saveSettings(custom);
    expect(loadSettings()).toEqual(custom);
  });

  it('retourne les valeurs par défaut si localStorage est corrompu ou hors limites', () => {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, '{json-invalide');
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);

    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        normalDelayDays: 99,
        feesDeducted: 'oui',
        returnFeePct: -10,
        toleranceDa: -5,
      }),
    );
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('prend en compte ?today=2026-12-15 et ignore 31/12/2026 ou 2026-02-30', () => {
    expect(resolveToday('?today=2026-12-15')).toEqual({
      today: '2026-12-15',
      isSimulated: true,
    });
    expect(formatDateFr('2026-12-15')).toBe('15/12/2026');

    expect(resolveToday('?today=31/12/2026').isSimulated).toBe(false);
    expect(resolveToday('?today=2026-02-30').isSimulated).toBe(false);
  });
});

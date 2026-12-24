import type { Settings } from '../domain/types';

export const SETTINGS_STORAGE_KEY = 'argent-bloque:settings:v1';

export const DEFAULT_SETTINGS: Settings = {
  normalDelayDays: 7,
  feesDeducted: true,
  returnFeePct: 100,
  toleranceDa: 0,
};

export function isValidNormalDelay(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 60
  );
}

export function isValidReturnFeePct(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 200
  );
}

export function isValidToleranceDa(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function sanitizeSettings(raw: unknown): Settings {
  if (raw === null || typeof raw !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }

  const candidate = raw as Record<string, unknown>;

  return {
    normalDelayDays: isValidNormalDelay(candidate.normalDelayDays)
      ? candidate.normalDelayDays
      : DEFAULT_SETTINGS.normalDelayDays,
    feesDeducted:
      typeof candidate.feesDeducted === 'boolean'
        ? candidate.feesDeducted
        : DEFAULT_SETTINGS.feesDeducted,
    returnFeePct: isValidReturnFeePct(candidate.returnFeePct)
      ? candidate.returnFeePct
      : DEFAULT_SETTINGS.returnFeePct,
    toleranceDa: isValidToleranceDa(candidate.toleranceDa)
      ? candidate.toleranceDa
      : DEFAULT_SETTINGS.toleranceDa,
  };
}

export function loadSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as unknown;
    return sanitizeSettings(parsed);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: Settings): void {
  try {
    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify(sanitizeSettings(settings)),
    );
  } catch {
    // Ignore storage quota or private mode errors silently
  }
}

import fr from '../../i18n/fr';
import { ImportError } from '../../import';

export const MAX_IMPORT_ROWS = 20_000;

const UNSUPPORTED_EXTENSIONS = [
  '.xls',
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.bmp',
  '.svg',
];

export const COURIER_OPTIONS = [
  'Yalidine',
  'ZR Express',
  'Maystro',
  'EMS',
  'Autre',
] as const;

export type CourierOption = (typeof COURIER_OPTIONS)[number];

export function isUnsupportedFile(fileName: string): boolean {
  const lower = fileName.trim().toLowerCase();
  return UNSUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function resolveCourierName(
  selected: CourierOption | '',
  customName: string,
): string {
  if (!selected) return '';
  if (selected === 'Autre') {
    return customName.trim();
  }
  return selected;
}

export function getImportErrorMessage(error: unknown): string {
  if (error instanceof ImportError) {
    switch (error.code) {
      case 'EMPTY_FILE':
        return fr.import.errors.emptyFile;
      case 'NO_HEADER_ROW':
        return fr.import.errors.noHeaderRow;
      case 'INVALID_HEADER_ROW':
        return fr.import.errors.invalidHeaderRow;
    }
  }
  return fr.import.errors.readError;
}

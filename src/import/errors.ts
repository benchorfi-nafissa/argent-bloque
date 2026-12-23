export type ImportErrorCode =
  'EMPTY_FILE' | 'NO_HEADER_ROW' | 'INVALID_HEADER_ROW';

export class ImportError extends Error {
  readonly code: ImportErrorCode;

  constructor(code: ImportErrorCode, message: string) {
    super(message);
    this.name = 'ImportError';
    this.code = code;
  }
}

export type CsvDelimiter = ',' | ';' | '\t';

export type TextEncoding = 'utf-8' | 'windows-1252';

export interface RawTable {
  headers: string[];
  rows: string[][];
  sourceName: string;
}

export interface ReadFileResult {
  text: string;
  encoding: TextEncoding;
  bom: boolean;
}

export interface ParseTextResult {
  rows: string[][];
  delimiter: CsvDelimiter;
}

export interface BuildRawTableOptions {
  headerRow?: number;
}

export interface BuildRawTableResult {
  table: RawTable;
  headerRow: number;
  delimiter: CsvDelimiter;
}

export interface ImportCsvResult extends BuildRawTableResult {
  encoding: TextEncoding;
  bom: boolean;
}

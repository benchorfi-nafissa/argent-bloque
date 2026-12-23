import { ImportError } from './errors';
import type { ReadFileResult, TextEncoding } from './types';

const UTF8_BOM = [0xef, 0xbb, 0xbf] as const;

function hasUtf8Bom(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 3 &&
    bytes[0] === UTF8_BOM[0] &&
    bytes[1] === UTF8_BOM[1] &&
    bytes[2] === UTF8_BOM[2]
  );
}

/**
 * Décode des octets en UTF-8 strict, puis bascule en Windows-1252 si invalide.
 */
export function decodeBytes(bytes: Uint8Array): ReadFileResult {
  const bom = hasUtf8Bom(bytes);
  const payload = bom ? bytes.subarray(3) : bytes;

  let text: string;
  let encoding: TextEncoding;

  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(payload);
    encoding = 'utf-8';
  } catch {
    text = new TextDecoder('windows-1252').decode(payload);
    encoding = 'windows-1252';
  }

  const cleanText = text.startsWith('\uFEFF') ? text.slice(1) : text;
  if (cleanText.trim().length === 0) {
    throw new ImportError('EMPTY_FILE', 'Le fichier est vide.');
  }

  return {
    text: cleanText,
    encoding,
    bom: bom || text.startsWith('\uFEFF'),
  };
}

/**
 * Lit un fichier (ou Blob) et détecte son encodage et la présence d'un BOM.
 */
export async function readTextFile(file: Blob): Promise<ReadFileResult> {
  const buffer = await file.arrayBuffer();
  return decodeBytes(new Uint8Array(buffer));
}

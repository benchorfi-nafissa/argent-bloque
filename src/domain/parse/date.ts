/**
 * Parse une valeur brute en date format AAAA-MM-JJ.
 * @example parseDate("15/12/2026") // "2026-12-15"
 */
export function parseDate(raw: unknown): string | undefined {
  // Étape A : Si c'est un nombre, vérifier si c'est un numéro de série Excel (20000-80000)
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 20000 || raw > 80000) {
      return undefined;
    }
    // Numéro de série Excel: jours depuis 1899-12-30
    const excelEpoch = Date.UTC(1899, 11, 30);
    const date = new Date(excelEpoch + raw * 24 * 60 * 60 * 1000);
    return formatDate(date);
  }

  // Étape B : Si ce n'est pas une chaîne, retourner undefined
  if (typeof raw !== 'string') {
    return undefined;
  }

  const trimmed = raw.trim();

  if (trimmed === '') {
    return undefined;
  }

  // Extraire la partie date (avant l'espace ou T)
  const datePart = trimmed.split(/[\sT]/)[0] ?? '';

  // Formats possibles: AAAA-MM-JJ, JJ/MM/AAAA, JJ-MM-AAAA, JJ.MM.AAAA, JJ/MM/AA
  // ADR-003: Jour d'abord pour les formats avec slash, tiret ou point

  // Format AAAA-MM-JJ
  const isoMatch = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    if (!year || !month || !day) return undefined;
    return validateDate(year, month, day);
  }

  // Format JJ/MM/AAAA ou JJ-MM-AAAA ou JJ.MM.AAAA ou JJ/MM/AA
  const dmyMatch = datePart.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
  if (dmyMatch) {
    const [, day, month, yearRaw] = dmyMatch;
    if (!day || !month || !yearRaw) return undefined;
    // Si l'année a 2 chiffres, préfixer avec "20"
    const year = yearRaw.length === 2 ? '20' + yearRaw : yearRaw;
    return validateDate(year, month, day);
  }

  return undefined;
}

/**
 * Calcule le nombre de jours entre deux dates.
 * Les dates sont au format AAAA-MM-JJ.
 * @example daysBetween('2026-12-08', '2026-12-15') // 7
 */
export function daysBetween(from: string, to: string): number {
  const [fromYear, fromMonth, fromDay] = from.split('-').map(Number);
  const [toYear, toMonth, toDay] = to.split('-').map(Number);

  if (
    fromYear === undefined ||
    fromMonth === undefined ||
    fromDay === undefined ||
    toYear === undefined ||
    toMonth === undefined ||
    toDay === undefined
  ) {
    return 0;
  }

  const fromDate = new Date(Date.UTC(fromYear, fromMonth - 1, fromDay));
  const toDate = new Date(Date.UTC(toYear, toMonth - 1, toDay));

  const diffTime = toDate.getTime() - fromDate.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

function formatDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function validateDate(
  yearStr: string,
  monthStr: string,
  dayStr: string
): string | undefined {
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  // Vérifier les plages valides
  if (month < 1 || month > 12) return undefined;
  if (day < 1 || day > 31) return undefined;

  // Vérifier le nombre de jours dans le mois (gère les années bissextiles)
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > daysInMonth) return undefined;

  return formatDate(new Date(Date.UTC(year, month - 1, day)));
}

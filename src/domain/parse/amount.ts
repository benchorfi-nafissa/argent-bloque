/**
 * Parse une valeur brute en nombre.
 * @example parseAmount("6 500,00 DA") // 6500
 */
export function parseAmount(raw: unknown): number | undefined {
  // Étape A : vérifier si raw est déjà un nombre fini
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : undefined;
  }

  // Étape B : vérifier que raw est une chaîne
  if (typeof raw !== 'string') {
    return undefined;
  }

  let value = raw.trim();

  if (value === '') {
    return undefined;
  }

  // Détecter les nombres négatifs entre parenthèses
  const parenthesesNegative =
    value.startsWith('(') && value.endsWith(')');

  if (parenthesesNegative) {
    value = value.slice(1, -1);
  }

  // Détecter le signe négatif
  const negative = parenthesesNegative || /^[-−+]/.test(value);

  value = value.replace(/^[-−+]/, '');

  // Retirer les unités monétaires
  value = value.replace(/DA|DZD|د\.ج|ج\.د/gi, '');

  // Retirer les espaces classiques et insécables
  value = value.replace(/[\s\u00A0\u202F]/g, '');

  // Étape D : vérifier les caractères autorisés
  if (!/^[0-9.,]+$/.test(value)) {
    return undefined;
  }

  // Vérifier qu'il existe au moins un chiffre
  if (!/[0-9]/.test(value)) {
    return undefined;
  }

  // Étape E : gérer les séparateurs
  const hasComma = value.includes(',');
  const hasDot = value.includes('.');
  const separatorCount = (value.match(/[.,]/g) || []).length;

  let numericString: string;

  if (hasComma && hasDot) {
    // Les deux séparateurs sont présents : le dernier est le séparateur décimal
    const lastIndex = Math.max(value.lastIndexOf(','), value.lastIndexOf('.'));
    const integerPart = value.slice(0, lastIndex).replace(/[.,]/g, '');
    const decimalPart = value.slice(lastIndex + 1);

    // Le séparateur décimal ne doit apparaître qu'une fois (après le dernier séparateur)
    if (decimalPart.includes(',') || decimalPart.includes('.')) {
      return undefined;
    }

    numericString = integerPart + '.' + decimalPart;
  } else if (separatorCount > 1) {
    // Un seul type de séparateur, présent plusieurs fois → milliers
    const groups = value.split(/[.,]/);
    const firstGroup = groups[0];
    const restGroups = groups.slice(1);

    if (!firstGroup) {
      return undefined;
    }

    // Valide seulement si le premier groupe a 1 à 3 chiffres
    // et tous les suivants exactement 3
    if (firstGroup.length < 1 || firstGroup.length > 3) {
      return undefined;
    }
    if (!restGroups.every((g) => g.length === 3)) {
      return undefined;
    }

    numericString = groups.join('');
  } else if (separatorCount === 1) {
    // Un seul séparateur, présent une fois
    const lastIndex = Math.max(value.lastIndexOf(','), value.lastIndexOf('.'));
    const integerPart = value.slice(0, lastIndex);
    const decimalPart = value.slice(lastIndex + 1);

    // Milliers si : exactement 3 chiffres suivent, 1 à 3 chiffres précèdent,
    // et la partie avant n'est pas '0'
    const isThousands =
      decimalPart.length === 3 &&
      integerPart.length >= 1 &&
      integerPart.length <= 3 &&
      integerPart !== '0';

    if (isThousands) {
      numericString = integerPart + decimalPart;
    } else {
      numericString = integerPart + '.' + decimalPart;
    }
  } else {
    // Aucun séparateur
    numericString = value;
  }

  // Étape F : conversion finale
  const result = Number(numericString);

  if (!Number.isFinite(result)) {
    return undefined;
  }

  return negative ? -result : result;
}

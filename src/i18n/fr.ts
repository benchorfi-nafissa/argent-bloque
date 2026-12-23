const fr = {
  appTitle: 'Argent bloqué',
  privacyNotice: "Rien n'est envoyé : tes fichiers restent sur ton appareil.",
  import: {
    title: 'Importer un fichier ou coller un tableau',
    subtitle:
      'Charge un export CSV de ton livreur ou colle directement les lignes.',
    dropZoneLabel: 'Zone de dépôt de fichier CSV',
    dropZoneHint: 'Glisse ton fichier CSV ici ou clique pour le choisir',
    chooseFileButton: 'Choisir un fichier',
    pasteLabel: 'Ou colle un tableau ici (Excel, Google Sheets, navigateur)',
    pastePlaceholder: 'Colle ici les lignes copiées avec leurs en-têtes...',
    pasteButton: 'Analyser le collage',
    courierLabel: 'Livreur',
    courierPlaceholder: 'Choisis un livreur',
    courierCustomLabel: 'Nom du livreur',
    courierCustomPlaceholder: 'Ex. : Kazitour, Nord Express...',
    previewTitle: 'Aperçu des données',
    previewMeta: (totalRows: number, shownRows: number) =>
      `${totalRows} ligne${totalRows > 1 ? 's' : ''} au total (${shownRows} affichée${shownRows > 1 ? 's' : ''})`,
    headerRowLabel: "Ligne d'en-tête",
    continueButton: 'Continuer',
    nextStepPlaceholder: 'Fichier prêt pour l’association des colonnes (T06).',
    errors: {
      unsupportedType:
        'Ouvre le fichier et enregistre-le en CSV ou XLSX, ou copie-colle le tableau',
      tooManyRows:
        'Le fichier dépasse la limite de 20 000 lignes. Découpe-le en plusieurs fichiers.',
      emptyFile: 'Le fichier ou le texte est vide.',
      noHeaderRow: "Aucune ligne d'en-tête exploitable n'a été détectée.",
      invalidHeaderRow: "Le numéro de ligne d'en-tête est invalide.",
      readError: 'Impossible de lire ce fichier. Vérifie son format.',
    },
  },
  columns: {
    title: 'Associer les colonnes',
    subtitle:
      'Vérifie les colonnes devinées automatiquement ou choisis-les dans la liste.',
    requiredTag: 'Obligatoire',
    optionalTag: 'Optionnel',
    noneOption: '-- Aucune --',
    examplePrefix: 'Ex. :',
    previewValuesLabel: 'Premières valeurs',
    emptyPreview: 'Aucune valeur dans cette colonne',
    parsedLabel: 'Lu :',
    unparseableLabel: 'Illisible',
    unparseableCount: (count: number) =>
      `${count} valeur${count > 1 ? 's' : ''} illisible${count > 1 ? 's' : ''}`,
    duplicateColumnWarning:
      'Attention : une même colonne est associée à plusieurs champs.',
    backButton: 'Retour',
    continueButton: 'Continuer',
    nextStepPlaceholder:
      'Colonnes associées, prêt pour l’association des statuts (T08).',
  },
};

export default fr;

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
  statuses: {
    title: 'Associer les statuts',
    subtitle:
      'Vérifie ou choisis ce que signifie chaque statut trouvé dans ton fichier.',
    noneOption: '-- Choisir --',
    parcelCount: (count: number) => `${count} coli${count > 1 ? 's' : 's'}`,
    noStatusesFound: 'Aucun statut non vide détecté dans ce fichier.',
    options: {
      delivered: 'Livré',
      returned: 'Retourné',
      in_progress: 'En cours',
      ignored: 'Ignorer',
    },
    backButton: 'Retour',
    validateButton: 'Valider',
    continueButton: 'Voir le résumé',
    reimportButton: 'Ré-importer le fichier',
    confirmationTitle: 'Import terminé',
    confirmationSummary: (
      parcelsCount: number,
      ignoredCount: number,
      issuesCount: number,
    ) =>
      `${parcelsCount} colis importés, ${ignoredCount} ligne${ignoredCount > 1 ? 's' : ''} ignorée${ignoredCount > 1 ? 's' : ''}, ${issuesCount} anomalie${issuesCount > 1 ? 's' : ''}`,
    reimportNotice:
      'Pour modifier l’association après validation, ré-importe le fichier : les données brutes ont été supprimées de la mémoire (C4).',
    issuesTitle: 'Anomalies détectées',
    issueLinePrefix: (rowNumber: number) => `Ligne ${rowNumber}`,
    issueLabels: {
      MISSING_TRACKING: 'N° de suivi manquant (ligne ignorée)',
      DUPLICATE: 'Doublon : même n° de suivi déjà importé (ligne ignorée)',
      UNPARSEABLE_VALUE: 'Valeur illisible',
    },
    fieldLabels: {
      trackingId: 'N° de suivi',
      status: 'Statut',
      codAmount: 'Montant à encaisser',
      deliveryFee: 'Frais de livraison',
      deliveredAt: 'Date de livraison',
      payoutDate: 'Date de reversement',
      payoutAmount: 'Montant reversé',
    },
    summaryPlaceholder: 'Données prêtes pour le résumé (T10).',
  },
};

export default fr;

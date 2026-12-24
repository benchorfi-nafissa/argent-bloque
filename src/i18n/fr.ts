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
    fallbackColumn: (index: number) => `Colonne ${index}`,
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
    fallbackColumn: (index: number) => `Colonne ${index}`,
    fields: {
      trackingId: {
        label: 'N° de suivi',
        example: 'tracking, Réf, N° suivi',
      },
      status: {
        label: 'Statut',
        example: 'statut, Status',
      },
      codAmount: {
        label: 'Montant à encaisser (COD)',
        example: 'montant, COD, Montant colis',
      },
      deliveryFee: {
        label: 'Frais de livraison',
        example: 'frais, Delivery fee, frais_livraison',
      },
      deliveredAt: {
        label: 'Date de livraison',
        example: 'date_livraison, Livré le, Delivered on',
      },
      payoutDate: {
        label: 'Date de reversement',
        example: 'Payé le, Paid on, date_paiement',
      },
      payoutAmount: {
        label: 'Montant reversé',
        example: 'Montant payé, Paid amount, montant_verse',
      },
    },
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
  settings: {
    title: 'Réglages de calcul',
    toggleButton: 'Réglages',
    simulatedDateBadge: (formattedDate: string) =>
      `Date simulée : ${formattedDate}`,
    normalDelayLabel: 'Délai normal de reversement (jours)',
    normalDelayHelp:
      'Nombre de jours après la livraison avant qu’un reversement soit considéré en retard (0 à 60).',
    feesDeductedLabel: 'Frais de livraison déduits du reversement',
    feesDeductedYes: 'Oui (montant attendu = COD − frais)',
    feesDeductedNo: 'Non (montant attendu = COD complet)',
    feesDeductedHelp:
      'Indique si le livreur retient ses frais avant de te reverser l’argent.',
    returnFeePctLabel: 'Frais de retour (% des frais de livraison)',
    returnFeePctHelp:
      'Pourcentage des frais de livraison facturé par le livreur en cas de retour (0 à 200).',
    toleranceDaLabel: 'Tolérance d’écart (DA)',
    toleranceDaHelp:
      'Écart négatif toléré avant de marquer un reversement comme « reçu en moins » (≥ 0).',
    resetButton: 'Valeurs par défaut',
    errors: {
      normalDelayRange:
        'Le délai normal doit être un entier compris entre 0 et 60 jours.',
      returnFeeRange:
        'Les frais de retour doivent être compris entre 0 et 200 %.',
      toleranceRange:
        'La tolérance d’écart doit être supérieure ou égale à 0 DA.',
    },
  },
  summary: {
    title: 'Résumé',
    emptyTitle: 'Importe un fichier pour voir ton argent bloqué',
    emptyAction: 'Importer un fichier',
    importAnotherButton: 'Ajouter un fichier',
    viewSummaryButton: 'Résumé',
    duplicatesIgnored: (count: number) =>
      `${count} doublon${count > 1 ? 's' : ''} ignoré${count > 1 ? 's' : ''}`,
    datasets: {
      title: 'Fichiers chargés',
      parcelCount: (count: number) => `${count} colis`,
      anomalyCount: (count: number) =>
        `${count} anomalie${count > 1 ? 's' : ''}`,
      removeButton: 'Retirer',
      resetAllButton: 'Tout effacer',
      confirmResetPrompt: 'Effacer tous les fichiers et colis en mémoire ?',
      confirmResetYes: 'Confirmer',
      confirmResetCancel: 'Annuler',
    },
    kpi: {
      blocked: 'Argent bloqué',
      late: 'Dont en retard',
      shortPaid: 'Reçu en moins',
      expected: 'Attendu',
      received: 'Déjà reçu',
      returnRate: 'Taux de retour',
      returnCost: 'Coût des retours',
      avgDelay: 'Délai moyen',
      parcelCount: (count: number) => `${count} colis`,
    },
    courierTable: {
      title: 'Par livreur',
      courier: 'Livreur',
      delivered: 'Livrés',
      returned: 'Retournés',
      blocked: 'Bloqué',
      late: 'En retard',
      shortPaid: 'Reçu en moins',
      avgDelay: 'Délai moyen',
    },
    parcelsTable: {
      title: 'Détail des colis',
      filtersAriaLabel: 'Filtres',
      searchLabel: 'Rechercher par n° de suivi',
      searchPlaceholder: 'Ex. : YAL-0004...',
      filters: {
        all: 'Tous',
        blocked: 'Bloqués',
        late: 'En retard',
        short_paid: 'Reçus en moins',
        returned: 'Retournés',
        anomaly: 'Avec anomalie',
      },
      columns: {
        trackingId: 'N° de suivi',
        courier: 'Livreur',
        state: 'État',
        expected: 'Attendu',
        detail: 'Attente / Écart',
      },
      states: {
        waiting: '⏳ En attente',
        late: '⚠️ En retard',
        unknown_date: '❓ Date inconnue',
        received: '✅ Reçu',
        short_paid: '🔻 Reçu en moins',
        received_unknown_amount: '❔ Montant inconnu',
        not_applicable: '— Non applicable',
      },
      returnedLabel: '↩️ Retourné',
      inProgressLabel: '🚚 En cours',
      noMatch: 'Aucun colis ne correspond à ce filtre.',
      prevPage: 'Précédent',
      nextPage: 'Suivant',
      pageIndicator: (page: number, totalPages: number) =>
        `Page ${page} / ${totalPages}`,
    },
    anomalies: {
      title: 'À vérifier',
      empty: 'Aucune anomalie détectée.',
      showRows: 'Voir les lignes concernées',
      labels: {
        MISSING_TRACKING: 'N° de suivi manquant (lignes ignorées)',
        DUPLICATE: 'Doublons de n° de suivi (lignes ignorées)',
        UNPARSEABLE_VALUE: 'Valeurs illisibles lors de l’import',
        MISSING_COD: 'Colis livrés sans montant à encaisser',
        MISSING_DELIVERY_DATE: 'Colis livrés sans date de livraison',
        MISSING_PAYOUT_AMOUNT: 'Reversements avec date mais sans montant',
        PAYOUT_BEFORE_DELIVERY: 'Date de reversement antérieure à la livraison',
        FUTURE_DATE: 'Date de livraison postérieure à la date du jour',
      },
    },
  },
  report: {
    title: 'Rapport partageable',
    openButton: 'Rapport / Imprimer',
    backButton: 'Retour au résumé',
    printButton: 'Imprimer / Enregistrer en PDF',
    copyButton: 'Copier le texte',
    copiedSuccess: 'Texte copié dans le presse-papiers !',
    copyFallbackNotice:
      'Copie automatique impossible : sélectionne et copie le texte ci-dessous.',
    textPreviewLabel: 'Texte prêt à partager (WhatsApp, SMS)',
    printTitle: 'Argent bloqué — Rapport',
    dateLabel: 'Date :',
    keyFigures: 'Chiffres clés',
    settingsSummary: (delayDays: number, feesDeducted: boolean) =>
      `Délai normal : ${delayDays} j · Frais déduits : ${feesDeducted ? 'oui' : 'non'}`,
    followUpTitle: 'Colis à relancer',
    noFollowUp: 'Aucun colis à relancer.',
    moreRows: (count: number) => `+ ${count} autre${count > 1 ? 's' : ''}`,
    printFooter:
      'Rapport généré dans le navigateur. Aucune donnée n’a été envoyée.',
  },
  privacy: {
    bannerLink: 'Confidentialité',
    title: 'Confidentialité et vérification',
    backButton: 'Retour',
    readTitle: 'Ce qui est lu',
    readItems: [
      'Tes fichiers CSV ou tableaux collés sont lus uniquement dans ton navigateur.',
      'Seules les colonnes que tu associes (n° de suivi, statut, montants, dates) sont conservées en mémoire.',
      'Les colonnes personnelles (nom, téléphone, adresse, wilaya) ne sont ni associées, ni affichées dans le résumé ou le rapport.',
    ],
    notKeptTitle: 'Ce qui n’est pas conservé',
    notKeptItems: [
      'Aucun fichier ni colis n’est envoyé sur un serveur.',
      'Aucune donnée de colis n’est enregistrée dans localStorage ou sessionStorage : fermer l’onglet efface tout.',
      'Seuls tes réglages de calcul sont enregistrés localement dans ton navigateur.',
    ],
    verifyTitle: 'Comment vérifier toi-même',
    verifyItems: [
      'Ouvre les outils de développement de ton navigateur → onglet Réseau, vide la liste, puis importe un fichier : aucune requête n’apparaît.',
      'Active le mode avion (ou coupe le Wi-Fi) après le chargement de la page : l’import, le résumé et le rapport fonctionnent normalement.',
    ],
  },
  stepper: {
    ariaLabel: 'Étapes du parcours',
    steps: {
      import: 'Fichiers',
      columns: 'Colonnes',
      statuses: 'Statuts',
      summary: 'Résumé',
      report: 'Rapport',
    },
  },
  errorBoundary: {
    title: 'Une erreur inattendue est survenue',
    description:
      'L’application a rencontré un problème technique. Clique sur « Recommencer » pour réinitialiser la session.',
    restartButton: 'Recommencer',
  },
  demo: {
    tryButton: 'Essayer avec des données fictives',
    banner: 'Données fictives',
  },
};

export default fr;

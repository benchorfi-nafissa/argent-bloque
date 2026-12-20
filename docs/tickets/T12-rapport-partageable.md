# T12 — Rapport partageable

- **Priorité :** Must · **Estimation :** 3 h · **Semaine :** 2 · **Dépend de :** T10
- **Branche suggérée :** `ticket/T12-rapport`

## Contexte

Le vendeur veut **montrer** ou **envoyer** le résultat : à son associé, à son livreur, ou à lui-même sur WhatsApp. Le rapport ne contient aucune donnée personnelle.

## Travail à faire

- [ ] `report/toText.ts` : `toText(summary, today): string`, fonction pure. Modèle ci-dessous ; les lignes dont la valeur est 0 (reçu en moins, retours) sont omises.
- [ ] `report/PrintReport.tsx` + feuille de style d’impression (A4 portrait) : titre, date, réglages utilisés (délai, frais déduits), chiffres clés, tableau par livreur, liste « Colis à relancer » (en retard ou reçus en moins) plafonnée à 50 lignes avec « + n autres », pied de page « Rapport généré dans le navigateur. Aucune donnée n’a été envoyée. »
- [ ] `features/report/ReportScreen.tsx` : aperçu du texte, bouton « Imprimer / Enregistrer en PDF » (`window.print()`), bouton « Copier le texte » (API Presse-papiers ; si la copie échoue, afficher le texte dans une zone sélectionnée).
- [ ] À l’impression : ni menu, ni boutons, ni bandeaux.

**Modèle du texte** (valeurs de `01` + `02` + `03`, date du 15/12/2026) :

```
📦 Argent bloqué — rapport du 15/12/2026

Colis livrés : 9 · retournés : 2 (18,2 %)
Attendu : 39 150 DA · déjà reçu : 17 150 DA

🔴 Bloqué chez les livreurs : 21 550 DA
   dont en retard : 15 600 DA (4 colis)
🟠 Reçu en moins que prévu : 450 DA (1 colis)
↩️ Coût des retours : 1 350 DA

Par livreur (bloqué) : Maystro 10 200 DA · Yalidine 6 800 DA · ZR Express 4 550 DA

Calculé dans mon navigateur, aucune donnée envoyée.
```

Selon la version d’ICU, le séparateur de milliers de `fr-FR` est l’espace fine insécable (U+202F) ou l’insécable (U+00A0). Garde-le dans le rapport (pas de retour à la ligne au milieu d’un montant) et **normalise-le en espace simple dans le test** avant de comparer.

## Critères d’acceptation

- [ ] `toText` reproduit le modèle pour le résumé fusionné (test de comparaison, espaces normalisés).
- [ ] Avec `05` (aucun écart), la ligne « Reçu en moins » est absente.
- [ ] Aperçu d’impression : A4 portrait, une page pour 20 colis à relancer ou moins, sans éléments d’interface.
- [ ] Échec du presse-papiers simulé (mock de `navigator.clipboard` qui rejette) : le texte reste copiable à la main.
- [ ] **Aucune donnée personnelle** : le rapport généré avec `01` ne contient ni `Client Test` ni `0000000001` (test).
- [ ] La date du rapport est le `today` de l’état (et non l’horloge système lue dans `report/`).

## Comment tester

1. Importe `01`, `02`, `03` : compare le texte au modèle.
2. Aperçu avant impression (Chrome, et le téléphone si possible) : une page propre.
3. Colle le texte dans WhatsApp Web : les montants ne se coupent pas.

## Pour la revue

Pureté de `toText`, styles d’impression isolés (`@media print`), gestion d’erreur du presse-papiers.

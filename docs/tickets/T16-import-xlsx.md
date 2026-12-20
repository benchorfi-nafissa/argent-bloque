# T16 — Import XLSX

- **Priorité :** *Should* · **Estimation :** 3 h · **Semaine :** 2 · **Dépend de :** T04, T07
- **Branche suggérée :** `ticket/T16-import-xlsx`

## Contexte

Beaucoup d’exports sont des fichiers Excel. À faire si H1 montre des exports en `.xlsx`, ou si le temps le permet (ordre de coupe : `PLANNING.md` §5).

## Travail à faire

- [ ] **Décision d’abord** : écris `docs/adr/ADR-009-xlsx.md`. Compare au moins deux bibliothèques (par exemple `read-excel-file`, SheetJS, ExcelJS) sur : état de maintenance, canal d’installation recommandé, taille du bundle, vulnérabilités connues, licence, support navigateur. Décide en 10 lignes. **Vérifie sur les pages officielles** : ne te fie ni à ma mémoire ni à de vieux tutoriels.
- [ ] `import/parseXlsx.ts` : première feuille → `string[][]` ; dates → `AAAA-MM-JJ` (cellules date **et** numéros de série) ; nombres compatibles avec `parseAmount` ; cellules vides → `''`.
- [ ] Brancher dans `ImportScreen` (`.xlsx` accepté ; `.xls` garde le message de T05).
- [ ] Taille : mesure ce que la lib ajoute au bundle. Si c’est lourd, charge-la en différé **mais précharge-la juste après le premier rendu** (même origine) : aucune requête ne doit partir pendant l’import (T13).

## Critères d’acceptation

- [ ] `07_export_fictif.xlsx` donne des colis **strictement égaux** à `normalized/07_export_fictif.parcels.json` (et identiques à ceux de `02`).
- [ ] La ligne d’en-tête est trouvée en 3e ligne non vide (`headerRow` = 3).
- [ ] Aucune requête réseau pendant l’import d’un `.xlsx` (onglet Réseau).
- [ ] ADR écrit, avec les sources consultées.
- [ ] Mode avion : l’import `.xlsx` fonctionne après le premier chargement.

## Comment tester

`npm test -- xlsx`, puis import de `07` à la main. Compare le résumé à celui de `02` seul.

## Pour la revue

Pertinence de l’ADR, gestion des dates Excel, impact sur le bundle.

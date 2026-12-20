# T07 — Normalisation des lignes

- **Priorité :** Must · **Estimation :** 2,5 h · **Semaine :** 1 · **Dépend de :** T02, T03, T06
- **Branche suggérée :** `ticket/T07-normalisation`

## Contexte

Transformer un tableau brut en colis propres en appliquant la règle R1 de la spec. C’est une fonction pure du domaine : aucune interface.

## Travail à faire

- [ ] `domain/normalize/normalizeRows.ts` : `normalizeRows({ raw, columns, statuses, courier }): NormalizeResult`.
- [ ] Appliquer R1 **dans l’ordre** : ligne vide → pas de n° de suivi (`MISSING_TRACKING`) → statut vide ou « ignorer » (compté dans `ignoredCount`) → doublon (`DUPLICATE`) → valeurs illisibles (`UNPARSEABLE_VALUE`, avec le nom du champ).
- [ ] `rowNumber` = position à partir de 1 dans `raw.rows`.
- [ ] Clé de statut : `trim`, minuscules, espaces multiples réduits. Statut absent du mapping → ligne ignorée et comptée (ne doit pas arriver depuis l’interface).
- [ ] Ne pas modifier `raw` ; ne garder que les champs associés (C4, C5).
- [ ] Helper de test : convertit `mappings/*.json` (noms d’en-tête) en `ColumnMapping` (indices) à partir des en-têtes du fichier.
- [ ] Tests : pour `01` à `06`, lire le fichier (avec T04), normaliser, comparer à `normalized/*.parcels.json`.

## Critères d’acceptation

- [ ] Résultat **strictement égal** à `normalized/*.parcels.json` pour `01` à `06` : colis, `issues`, `ignoredCount`.
- [ ] `03` : 3 colis, aucune anomalie, `ignoredCount` = 1 (ligne `Total`).
- [ ] `04` : `DUPLICATE` ligne 11, `MISSING_TRACKING` ligne 12, `UNPARSEABLE_VALUE` ligne 15 (champ `codAmount`), `ignoredCount` = 1.
- [ ] La table brute passée en entrée n’est pas modifiée (test avec `Object.freeze`).
- [ ] Aucun champ personnel dans les colis produits (test sur `01` : ni `client` ni `telephone`).
- [ ] Domaine pur : aucun import interdit.

## Comment tester

`npm test -- normalize`. Puis duplique une ligne de `01` dans un fichier de test : une anomalie `DUPLICATE` doit apparaître.

## Pour la revue

Ordre des vérifications, une petite fonction par règle, erreurs silencieuses.

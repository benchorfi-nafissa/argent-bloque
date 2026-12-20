# T04 — Lecture CSV et collage

- **Priorité :** Must · **Estimation :** 2,5 h · **Semaine :** 1 · **Dépend de :** T01
- **Branche suggérée :** `ticket/T04-lecture-csv`

## Contexte

Premier contact avec les fichiers réels : séparateurs différents, encodages différents, lignes de titre avant l’en-tête, BOM. Le collage d’un tableau utilise **la même fonction** (séparateur tabulation détecté).

## Travail à faire

- [ ] Ajouter `papaparse` (+ types). Vérifie la version, la licence et le nombre de dépendances avant de l’ajouter.
- [ ] `import/readFile.ts` : `File` → texte. Essayer UTF-8 strict (`TextDecoder` avec `fatal: true`), sinon `windows-1252`. Retirer le BOM. Renvoyer aussi l’encodage détecté.
- [ ] `import/parseText.ts` : texte → `string[][]`. Séparateur détecté parmi `,` `;` tabulation. Lignes vides ignorées, cellules « trim », guillemets gérés.
- [ ] `import/detectHeaderRow.ts` : propose la ligne d’en-tête (première ligne avec au moins 3 cellules non vides, en majorité non numériques) et renvoie son numéro (à partir de 1, parmi les lignes non vides).
- [ ] Construire `RawTable` : `headers`, `rows` (sans préambule ni en-tête ni lignes vides), `sourceName`. Option pour forcer le numéro de ligne d’en-tête.
- [ ] Erreurs **typées** (fichier vide, aucune ligne d’en-tête exploitable) : pas d’exception brute.

## Critères d’acceptation

- [ ] Pour `01`, `02`, `03`, `05`, `06` : séparateur, encodage, BOM, en-têtes (liste exacte), numéro de ligne d’en-tête et nombre de lignes sont égaux au bloc `expected` de `mappings/*.json`.
- [ ] `03` : BOM retiré, préambule ignoré (en-tête = 3e ligne non vide), `"3,500"` reste **une seule** cellule.
- [ ] `05` : `Livré`, `Retourné`, `Livré à domicile` s’affichent correctement (aucun `Ã©`).
- [ ] `06` (collage) : lu comme les autres, séparateur tabulation.
- [ ] `08` (5 000 lignes) : lu en moins d’une seconde dans le test (indicatif).
- [ ] Fichier vide → erreur typée testée.
- [ ] Aucun `fetch` ni accès réseau.

## Comment tester

`npm test -- import`. Ouvre `05` dans un éditeur en forçant l’encodage UTF-8 pour voir à quoi ressemble un fichier mal décodé, puis vérifie que ton code ne reproduit pas ça.

## Pour la revue

Gestion des erreurs, détection d’encodage, lisibilité de `detectHeaderRow`.

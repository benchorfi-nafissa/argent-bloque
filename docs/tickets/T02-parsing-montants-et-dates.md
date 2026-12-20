# T02 — Parsing des montants et des dates

- **Priorité :** Must · **Estimation :** 3 h · **Semaine :** 1 · **Dépend de :** T01
- **Branche suggérée :** `ticket/T02-parsing`

## Contexte

Les exports livreurs écrivent les nombres et les dates de dix façons différentes (`6 500`, `6.500,00`, `6,500`, `24-11-2026 09:12`, numéros de série Excel…). Un parsing approximatif donne des chiffres faux **sans aucune erreur visible** : c’est le bug le plus dangereux du projet. On l’isole dans des fonctions pures, testées par tableaux de cas.

## Travail à faire

- [ ] `domain/parse/amount.ts` : `parseAmount(raw: unknown): number | undefined` selon les règles ci-dessous.
- [ ] `domain/parse/date.ts` : `parseDate(raw: unknown): string | undefined` — renvoie `AAAA-MM-JJ`.
- [ ] `daysBetween(from: string, to: string): number` — entier, calcul sur des dates seules (UTC), sans heure ni fuseau.
- [ ] Tests « table-driven » : un tableau entrée → sortie par fonction (cas ci-dessous + les tiens).

### Règles — montants

1. Un nombre fini est renvoyé tel quel. `NaN`, `Infinity`, `null`, `undefined`, texte vide ou espaces → `undefined`.
2. Retirer `DA`, `DZD`, `د.ج` (insensible à la casse) puis **tous** les espaces (espace, insécable U+00A0, fine insécable U+202F).
3. Négatif : `-` ou `−` en tête, ou nombre entre parenthèses.
4. Ensuite, seuls `0-9 . ,` sont autorisés, sinon `undefined`.
5. Les deux séparateurs sont présents : le **dernier** est le séparateur décimal (il ne doit apparaître qu’une fois), l’autre sépare les milliers.
6. Un seul type de séparateur, présent plusieurs fois : milliers. Valide seulement si le premier groupe a 1 à 3 chiffres et tous les suivants exactement 3 ; sinon `undefined`.
7. Un seul séparateur, présent une fois : **milliers** si exactement 3 chiffres suivent, 1 à 3 chiffres précèdent et la partie avant n’est pas `0` ; sinon **décimal**.
8. Aucun arrondi dans le parsing.

Cas à faire passer :

| Entrée | Sortie |
|---|---|
| "6500" | `6500` |
| "6 500" | `6500` |
| "6 500" (espace insécable U+00A0) | `6500` |
| "6500 DA" | `6500` |
| "6 500,00 DA" | `6500` |
| "6.500,00" | `6500` |
| "6,500.00" | `6500` |
| "6,500" | `6500` |
| "6.500" | `6500` |
| "0,500" | `0.5` |
| "6500,5" | `6500.5` |
| "6500.50" | `6500.5` |
| "6500,500" | `6500.5` |
| "1.234.567" | `1234567` |
| "-1 500" | `-1500` |
| "(1 500)" | `-1500` |
| "12,5,3" | `undefined` |
| "12x00" | `undefined` |
| `""`, `"   "`, `null`, `undefined` | `undefined` |
| `6500` (nombre) | `6500` |
| `NaN` | `undefined` |

### Règles — dates

1. Un nombre entre 20 000 et 80 000 est un numéro de série Excel (jours depuis le 1899-12-30). Tout autre nombre → `undefined`.
2. Texte accepté : `AAAA-MM-JJ`, `JJ/MM/AAAA`, `JJ-MM-AAAA`, `JJ.MM.AAAA`, `JJ/MM/AA` (→ 20AA), avec une heure optionnelle ignorée (`T10:30:00`, ` 14:30`).
3. **Jour d’abord** (ADR-003) : `05/01/2027` est le 5 janvier 2027.
4. Date impossible (`31/02/2026`, `2026-13-01`) → `undefined`.
5. **Interdit** : `new Date(texte)` (résultat différent selon le navigateur).

Cas à faire passer :

| Entrée | Sortie |
|---|---|
| "2026-12-15" | `"2026-12-15"` |
| "2026-12-15T10:30:00" | `"2026-12-15"` |
| "15/12/2026" | `"2026-12-15"` |
| "15-12-2026 14:30" | `"2026-12-15"` |
| "15.12.2026" | `"2026-12-15"` |
| "5/1/2027" | `"2027-01-05"` |
| "05/01/27" | `"2027-01-05"` |
| "29/02/2028" | `"2028-02-29"` |
| "29/02/2027" | `undefined` |
| "31/02/2026" | `undefined` |
| "2026-13-01" | `undefined` |
| `""`, `null` | `undefined` |
| "hier" | `undefined` |
| `46371` (nombre = série Excel) | `"2026-12-15"` |
| `12` (nombre) | `undefined` |

## Critères d’acceptation

- [ ] Tous les cas des deux tableaux passent, plus au moins 10 cas de ta part.
- [ ] Aucun `any`, aucune dépendance externe, aucun `new Date(string)`.
- [ ] `daysBetween('2026-12-08', '2026-12-15') === 7` ; fin de mois, année bissextile et changement d’année sont testés.
- [ ] Les résultats ne dépendent pas du fuseau horaire : les tests passent avec `TZ=Pacific/Auckland` **et** `TZ=America/Los_Angeles`.
- [ ] Chaque fonction a une ligne de JSDoc avec un exemple.

## Comment tester

1. `npm test -- parse`
2. `TZ=Pacific/Auckland npm test -- parse` puis `TZ=America/Los_Angeles npm test -- parse`
3. Casse une règle exprès (par exemple traite `6,500` comme décimal) : au moins un test doit devenir rouge.

## Pour la revue

Lisibilité de la décision sur les séparateurs (pas de regex illisible), cas limites oubliés, logique dupliquée entre `amount` et `date`.

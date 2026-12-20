# T03 — Moteur de calcul

- **Priorité :** Must · **Estimation :** 4,5 h · **Semaine :** 1 · **Dépend de :** T01, T02
- **Branche suggérée :** `ticket/T03-moteur-de-calcul`

## Contexte

C’est le cœur du produit : une erreur ici, c’est un vendeur qui croit avoir 21 550 DA bloqués alors qu’il en a 12 000. Le moteur est en TypeScript pur (aucun React, aucune API navigateur), alimenté par des colis **déjà normalisés**. Il se teste **sans interface**, avec `test-data/normalized/` et `test-data/expected/`.

## Travail à faire

- [ ] `domain/types.ts` : les types de `ARCHITECTURE.md` §5 (noms figés).
- [ ] `domain/compute/deriveParcel.ts` : applique R2 à R10 de `SPEC.md` §7. L’horloge est un **paramètre** (`today: string`) ; interdit : `new Date()` et `Date.now()` dans `domain/`.
- [ ] `domain/compute/summarize.ts` : résumé global + par livreur + comptage des anomalies (R7, R8, R9 et champs du §7).
- [ ] Arrondir à 2 décimales après chaque addition d’argent (ADR-008).
- [ ] Règle ESLint `no-restricted-imports` : `domain/` n’importe ni `react`, ni `import/`, `mapping/`, `report/`, `features/`, `app/`.
- [ ] Helper de test `src/test/fixtures.ts` : charge un JSON de `test-data/` (`null` → `undefined`).
- [ ] Tests : pour chaque ligne du tableau, comparer ton résultat au JSON attendu.

| Entrée (`normalized/`) | Réglages | Attendu (`expected/`) |
|---|---|---|
| `01` + `02` + `03` concaténés | défaut | `01_02_03_merge.summary.json` |
| `04_cas_limites` | défaut | `04_cas_limites.summary.json` |
| `04_cas_limites` | 3 variantes | `04_cas_limites.variants.json` |
| `05`, `06`, `07` | défaut | `05_…`, `06_…`, `07_…` |

Horloge de tous les tests : `2026-12-15`. Les `issues` de `normalized/` (anomalies d’import) s’ajoutent au comptage des anomalies.

## Critères d’acceptation

- [ ] `01` + `02` + `03` : résumé strictement égal à `01_02_03_merge.summary.json` (dont **21 550 DA bloqués** et **−450 DA**). Tolérance : 0 sur les montants, 1e-6 sur `returnRate`.
- [ ] `04` : identique pour les réglages par défaut **et** pour les 3 variantes.
- [ ] Les `parcels` dérivés (état, jours d’attente, écart, anomalies) sont égaux à ceux du JSON attendu.
- [ ] Seuils testés : 7 jours = `waiting`, 8 jours = `late` ; avec délai 14, un colis à 14 jours = `waiting`.
- [ ] Chaque règle R2 à R10 a au moins un test dont le nom cite la règle (ex. `R4 — 8 jours d’attente = en retard`).
- [ ] Fonctions pures : aucun import interdit (la règle ESLint le vérifie), aucune mutation des entrées (test avec `Object.freeze`).
- [ ] Couverture ≥ 90 % sur `domain/compute`.

## Comment tester

1. `npm test -- compute`.
2. Modifie une règle exprès (par exemple `>` en `>=` sur le délai) : un test doit devenir rouge.
3. Lance les tests avec `TZ=Pacific/Auckland` : même résultat.

## Pour la revue

Une fonction par règle (lisibilité), arrondis, immutabilité, noms des tests.

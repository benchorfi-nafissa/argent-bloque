# T08 — Association des statuts

- **Priorité :** Must · **Estimation :** 3 h · **Semaine :** 1 (fin) · **Dépend de :** T06, T07
- **Branche suggérée :** `ticket/T08-association-statuts`

## Contexte

Chaque livreur écrit ses statuts à sa façon (`Livré`, `Delivered`, `Livré à domicile`, `Retourné au vendeur`…). On liste les valeurs trouvées, on **propose** une association quand c’est sûr, l’utilisateur confirme. **Jamais de devinette risquée** : « Non livré » ne doit pas devenir « Livré ».

## Travail à faire

- [ ] `mapping/suggestStatuses.ts` : `suggestStatuses(values: string[]): StatusMapping`. Clé = valeur normalisée ; seules les valeurs sûres reçoivent une suggestion.
- [ ] Règles de suggestion :
  - comparaison par **mots entiers**, sans accents ni casse (`livraison` n’est pas `livré`) ;
  - mots d’une négation (`non`, `pas`, `not`) → aucune suggestion ;
  - mots de **deux catégories** → aucune suggestion ;
  - `annulé` / `cancelled` → « ignorer ».
- [ ] `features/statuses/StatusMappingScreen.tsx` : valeurs distinctes de la colonne statut avec le **nombre de colis** pour chacune, et un choix (Livré / Retourné / En cours / Ignorer). Les valeurs vides ne sont pas listées (lignes ignorées d’office).
- [ ] « Valider » désactivé tant qu’une valeur n’a pas de choix.
- [ ] À la validation : `FINALIZE_DATASET` → `normalizeRows` (T07) → stocker `parcels`, `issues`, `ignoredCount`, **supprimer `raw`**, `stage = 'ready'`.
- [ ] Écran de confirmation : « n colis importés, m lignes ignorées, k anomalies », avec la liste des anomalies (numéro de ligne + libellé français).
- [ ] Modifier l’association après validation = ré-importer le fichier (assumé, à cause de C4) : message clair.

## Critères d’acceptation

- [ ] Tests de suggestion :
  - `Livré`, `livré`, `Delivered`, `Livré à domicile` → livré ;
  - `Retourné`, `Retourné au vendeur`, `Returned`, `retour` → retourné ;
  - `En cours de livraison`, `In transit`, `en attente` → en cours ;
  - `Annulé` → ignorer ;
  - **`Non livré`, `Retour en cours`, `???` → aucune suggestion.**
- [ ] Impossible de valider tant qu’une valeur reste sans choix (test Testing Library).
- [ ] Après validation, `dataset.raw` vaut `undefined` (test du reducer) et `stage` vaut `'ready'`.
- [ ] Pour `01`, `02`, `03`, les colis du dataset sont égaux à `normalized/*.parcels.json` en passant par l’interface (test d’intégration).
- [ ] Les statuts vides ne bloquent pas la validation (cas `03`, ligne `Total`).

## Comment tester

Importe `01`, `02`, `03`, `05` : les suggestions sont justes. Importe `04` : `Annulé` est proposé en « ignorer ». Vérifie (outils React, ou un `console.log` temporaire retiré avant la PR) que `raw` a disparu.

## Pour la revue

Faux positifs des suggestions, séparation données / logique, accessibilité de la liste.

# T20 — Tests de bout en bout

- **Priorité :** *Could* · **Estimation :** 3 h · **Dépend de :** T15
- **Branche suggérée :** `ticket/T20-e2e`

## Contexte

Un filet de sécurité qui rejoue le parcours complet et **vérifie la promesse de confidentialité** à chaque PR.

## Travail à faire

- [ ] Playwright (Chromium), lancé sur `vite preview` dans la CI.
- [ ] Scénario 1 : import de `01`, `02`, `03` avec `?today=2026-12-15` → 21 550 DA bloqués, 450 DA reçus en moins.
- [ ] Scénario 2 : import de `04` → le bloc « À vérifier » liste 8 types d’anomalies.
- [ ] Scénario 3 : mode démo → mêmes chiffres que le scénario 1.
- [ ] Dans **tous** les scénarios : écouter `page.on('request')` et échouer si une requête sort de l’origine de l’application, ou s’il y en a du tout après le chargement initial.
- [ ] Captures d’écran jointes à la CI en cas d’échec.

## Critères d’acceptation

- [ ] Les 3 scénarios passent en CI en moins de 2 minutes.
- [ ] Un `fetch` ajouté volontairement dans le code fait échouer les scénarios (essaie, puis annule).
- [ ] Les fichiers sont lus depuis `test-data/` (aucune copie).

## Comment tester

`npm run test:e2e` en local, puis en CI sur une PR de test.

## Pour la revue

Fiabilité (pas de pauses arbitraires), sélecteurs accessibles, lisibilité des scénarios.

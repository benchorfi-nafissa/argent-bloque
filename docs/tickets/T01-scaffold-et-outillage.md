# T01 — Scaffold et outillage

- **Priorité :** Must · **Estimation :** 2 h · **Semaine :** 1 · **Dépend de :** —
- **Branche suggérée :** `ticket/T01-scaffold`

## Contexte

On pose une base propre pour que le lint, les types et les tests protègent le projet dès la première ligne, en particulier la contrainte « aucun appel réseau » (C1).

## Travail à faire

- [ ] Créer le dépôt `argent-bloque` ; y copier `docs/` et `test-data/`.
- [ ] Vite + React + TypeScript ; version de Node figée dans `.nvmrc` ; dépendances figées par le lockfile.
- [ ] TypeScript strict (`strict`, `noUncheckedIndexedAccess`).
- [ ] ESLint (typescript-eslint, react-hooks) + Prettier ; scripts `dev`, `build`, `preview`, `lint`, `typecheck`, `test`.
- [ ] Vitest + Testing Library + jsdom ; un test de fumée qui rend `<App />`.
- [ ] Créer les dossiers de `ARCHITECTURE.md` §3 (avec `.gitkeep`).
- [ ] Workflow GitHub Actions : lint, typecheck, test et build à chaque PR.
- [ ] `README.md` : but du projet, commandes, lien vers `docs/`.
- [ ] Page minimale : titre + phrase « Rien n’est envoyé : tes fichiers restent sur ton appareil. » (texte dans `i18n/fr.ts`).

## Critères d’acceptation

- [ ] `npm ci && npm run lint && npm run typecheck && npm test && npm run build` passe en local **et** en CI.
- [ ] Les dossiers suivent l’architecture (tout écart est justifié dans la description de la PR).
- [ ] Dépendances de production : uniquement `react` et `react-dom`.
- [ ] Aucune erreur ni avertissement dans la console au chargement.
- [ ] Une autre personne peut lancer le projet avec le README, en 3 commandes.

## Comment tester

1. Clone le dépôt dans un dossier vide et lance les commandes ci-dessus.
2. `npm run dev` : la page s’affiche, la console est vide.
3. Introduis volontairement une erreur de lint dans une PR : la CI doit passer au rouge.

## Pour la revue

`tsconfig`, scripts, versions, workflow CI, dépendances inutiles.

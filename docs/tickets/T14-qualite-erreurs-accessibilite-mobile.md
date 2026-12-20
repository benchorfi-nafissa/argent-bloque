# T14 — Qualité : erreurs, accessibilité, mobile

- **Priorité :** Must · **Estimation :** 2,5 h · **Semaine :** 2 · **Dépend de :** T10, T12
- **Branche suggérée :** `ticket/T14-qualite`

## Contexte

Un vendeur sur un petit téléphone, avec un fichier qui n’est pas exactement comme prévu : l’outil doit rester clair et ne jamais afficher une page blanche.

## Travail à faire

- [ ] `ErrorBoundary` : message en français + bouton « Recommencer » qui efface l’état.
- [ ] Parcourir chaque écran : état vide, état d’erreur, texte des erreurs (toujours une phrase qui dit **quoi faire**).
- [ ] Navigation : `Stepper` (Fichiers → Colonnes → Statuts → Résumé → Rapport), focus déplacé sur le titre à chaque changement d’étape, retour arrière possible tant que `raw` existe.
- [ ] Accessibilité de base : un `<h1>` par écran, champs étiquetés, ordre de tabulation logique, focus visible, contrastes suffisants, rien d’uniquement signalé par la couleur.
- [ ] Mobile : tout fonctionne à 360 px ; zones tactiles d’au moins 44 px ; pas de défilement horizontal de la page.
- [ ] Textes : tout passe par `i18n/fr.ts` ; aucun texte français en dur dans les composants.
- [ ] Vérifier les navigateurs : Chrome Android, Firefox ou Chrome bureau, Safari iOS si tu y as accès (sinon note-le).

## Critères d’acceptation

- [ ] Une erreur volontaire dans un composant affiche l’écran d’erreur, pas une page blanche.
- [ ] Parcours complet au clavier, sans souris, de l’import au rapport.
- [ ] Audit d’accessibilité des outils de développement (Lighthouse) ≥ 90 sur l’écran résumé (indicatif) ; les problèmes restants sont listés dans la PR.
- [ ] 360 px : aucun texte coupé, aucun bouton inaccessible.
- [ ] Recherche dans `src/features` : aucune chaîne française en dur.

## Comment tester

Parcours complet sur ton téléphone avec `01`, `02`, `03`. Puis avec `04` (le plus piégeux) et un fichier que tu viens d’inventer avec un mauvais en-tête.

## Pour la revue

Messages d’erreur utiles, ordre de focus, absence de texte en dur.

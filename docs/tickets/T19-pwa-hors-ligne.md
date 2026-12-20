# T19 — PWA hors-ligne

- **Priorité :** *Could* · **Estimation :** 2 h · **Dépend de :** T15
- **Branche suggérée :** `ticket/T19-pwa`

## Contexte

Rendre le « mode avion » vrai **dès la deuxième visite**, et permettre « Ajouter à l’écran d’accueil ».

## Travail à faire

- [ ] Manifeste (nom, icônes, couleurs, `display: standalone`) et service worker qui pré-met en cache tous les fichiers du build (plugin dédié ou écriture à la main : explique ton choix dans la PR).
- [ ] Le service worker ne fait **aucune requête** autre que celles de ses propres fichiers statiques. Stratégie de mise à jour documentée (nouvelle version → message « Mettre à jour »).
- [ ] Les règles ESLint de T13 ne s’appliquent pas au code généré : exclusion ciblée et commentée, pas globale.
- [ ] La CSP de T13 reste valable (`worker-src 'self'`).

## Critères d’acceptation

- [ ] Après une première visite, réseau coupé, rechargement : import, résumé et rapport fonctionnent.
- [ ] « Installer l’application » est proposé sur Chrome Android.
- [ ] Une nouvelle version déployée est proposée à l’utilisateur sans casser une session en cours.
- [ ] Onglet Réseau toujours vide pendant l’utilisation.

## Comment tester

Visite, coupe le Wi-Fi, recharge, importe `01`. Déploie une version modifiée et observe le message de mise à jour.

## Pour la revue

Stratégie de cache, absence de requête parasite, effets sur les tests.

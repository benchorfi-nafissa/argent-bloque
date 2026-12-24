# Argent bloqué

> Combien d’argent vos livreurs vous doivent-ils encore ? Réponse en moins de 2 minutes, dans le navigateur, sans compte et sans envoyer le moindre fichier.

**Statut :** 🚧 v0 en cours de développement · **Démo en ligne :** [benchorfi-nafissa.github.io/argent-bloque](https://benchorfi-nafissa.github.io/argent-bloque/) · [Avancement](#avancement)

**Argent bloqué** est une application web pour les vendeurs en ligne payés à la livraison (COD, *cash on delivery*). Elle lit les exports de leurs sociétés de livraison **dans le navigateur** et affiche l’argent encore bloqué chez les livreurs, les reversements en retard ou incomplets, et le coût des retours. **Rien n’est envoyé, rien n’est conservé.**

> 🇬🇧 **In short:** Argent bloqué shows cash-on-delivery sellers in Algeria, in under two minutes, how much money their couriers still owe them. It runs entirely in the browser (React, Vite, TypeScript): no account, no server, and no data ever leaves the device.

## Le problème

Un vendeur indépendant (Facebook, Instagram, TikTok, WhatsApp) expédie 30 à 300 colis par mois avec au moins deux sociétés de livraison. Chacune encaisse le paiement du client à la livraison, puis le reverse au vendeur (le *reversement*), avec un délai variable et parfois un montant inférieur à celui attendu. Résultat : le vendeur ne sait pas précisément combien d’argent est bloqué, ni quels colis relancer. Aujourd’hui, ce suivi se fait à la main, dans un tableur.

## Ce que fait l’application (v0)

- **Import** d’un ou plusieurs exports de livreurs : fichier CSV (dépôt ou sélection) ou tableau copié-collé.
- **Association des colonnes et des statuts**, devinée automatiquement puis confirmée en un clic.
- **Fusion** de plusieurs fichiers (un par livreur), avec dédoublonnage.
- **Résumé** global et par livreur, avec la liste des colis (filtres et recherche).
- **Réglages** : délai normal de reversement, frais déduits ou non, frais de retour, tolérance d’écart.
- **Rapport partageable** : impression / PDF et texte copiable pour WhatsApp.
- **Mode démo** avec des données fictives.
- **Mobile d’abord** : pensé pour les téléphones Android, utilisable dès 360 px de large, en français.

Périmètre complet, règles de calcul (R1 à R10) et ce qui est hors v0 : voir la [spécification](docs/SPEC.md) (la section 7 fait foi pour les calculs).

## Confidentialité : rien ne sort, rien ne reste

- **100 % côté navigateur :** aucune requête réseau applicative après le chargement de la page.
- **Aucune donnée de colis conservée :** tout vit en mémoire et disparaît à la fermeture de l’onglet. Seuls les réglages et les noms de colonnes des profils d’association peuvent aller dans `localStorage`.
- **Pas de compte, de cookie, d’analytics ni de CDN.**
- **Les colonnes personnelles** (nom, téléphone, adresse) ne sont jamais proposées à l’association, ni affichées dans le résumé ou le rapport.

Ces garanties se vérifient par des règles ESLint, une politique de sécurité du navigateur et des tests automatiques (ticket T13).

### Comment vérifier la confidentialité vous-même

1. Ouvrez les outils de développement du navigateur → onglet **Réseau**, videz la liste, puis importez un fichier (ou cliquez sur **Essayer avec des données fictives**) : aucune requête réseau n’est émise.
2. Activez le **mode avion** (ou coupez le Wi-Fi) après le chargement initial de la page : l’import, le résumé et le rapport fonctionnent intégralement.

## Déploiement

Hébergé gratuitement sur **GitHub Pages** : zéro secret externe à gérer et déploiement automatique depuis `main` via GitHub Actions (uniquement si `lint`, `typecheck`, `test` et `build` réussissent). La politique CSP est injectée dans `index.html` au build (et dans `public/_headers` pour les hébergeurs compatibles).

## Démarrer

Prérequis : Node.js version `24` (celle du fichier `.nvmrc`) et npm.

```bash
git clone https://github.com/benchorfi-nafissa/argent-bloque.git
cd argent-bloque
npm ci && npm run dev
```

L’application est servie à l’adresse affichée dans le terminal.

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Sert le build de production |
| `npm run lint` | ESLint |
| `npm run typecheck` | Vérification TypeScript (mode strict) |
| `npm test` | Tests Vitest |

Les fichiers de `test-data/` sont **fictifs** (avec leurs résultats attendus). Ne jamais committer de vrais exports de livreurs.

## Documentation

| Document | Contenu |
|---|---|
| [`docs/SPEC.md`](docs/SPEC.md) | Objectif, périmètre, contraintes, règles de calcul, critères de succès |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Principes, décisions, structure des dossiers, contrats de types, tests, conventions |
| [`docs/PLANNING.md`](docs/PLANNING.md) | Calendrier de la v0 et point de contrôle de la semaine 3 |
| [`docs/REVIEW.md`](docs/REVIEW.md) | Processus de revue et définition de « terminé » |
| [`docs/tickets/`](docs/tickets/00-INDEX.md) | Tickets T01 à T20 |

## Conventions de travail

Une branche et une pull request par ticket, commits courts (`feat:`, `fix:`, `test:`, `docs:`, `chore:`). Détails dans [`docs/REVIEW.md`](docs/REVIEW.md) et dans la section 10 de [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Avancement

Jalons de la v0 (20 → 31 décembre 2026). Calendrier détaillé : [`docs/PLANNING.md`](docs/PLANNING.md).

- [ ] **Jour 1 (20/12)** — dépôt créé, CI verte, tests de parsing verts
- [ ] **M1 (21/12)** — tests du moteur de calcul verts
- [ ] **M2 (23/12)** — dépôt des fichiers `01`, `02`, `03` : aperçu et colonnes devinées
- [ ] **M3 (27/12)** — import complet et réglages
- [ ] **M4 (28/12)** — « 21 550 DA bloqués » avec les trois fichiers fusionnés
- [ ] **M5 (29/12)** — rapport PDF et texte WhatsApp
- [ ] **M6 (30/12)** — v0 en ligne et mode démo
- [ ] **Gel de la v0 (31/12)** — tag `v0.1.0`
- [ ] **Point de contrôle (07/01/2027)** — bilan de la bêta avec de vrais vendeurs
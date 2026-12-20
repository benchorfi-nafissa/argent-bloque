# T15 — Déploiement et mode démo

- **Priorité :** Must · **Estimation :** 1,5 h · **Semaine :** 2 · **Dépend de :** T12, T13
- **Branche suggérée :** `ticket/T15-deploiement`

## Contexte

Un lien public qu’on peut mettre dans un post, et un bouton pour **essayer sans fichier** : le visiteur n’a alors aucune confiance à accorder.

## Travail à faire

- [ ] Mode démo : bouton « Essayer avec des données fictives » sur l’écran d’import. Il charge `01`, `02`, `03` **embarqués dans le build** (import `?raw` de Vite, **pas de `fetch`** : C1) avec leurs associations prédéfinies, et ouvre le résumé. Bandeau « Données fictives ».
- [ ] En mode démo, la date du jour est **fixée au 15/12/2026** (badge visible) : les chiffres restent identiques quelle que soit la date réelle.
- [ ] Les fichiers de démo sont des copies de `test-data/` placées dans `src/demo/` ; un test vérifie qu’elles sont identiques aux originaux.
- [ ] Déploiement statique gratuit (Cloudflare Pages, Netlify ou GitHub Pages : choisis et justifie en 2 lignes dans le README). Déploiement automatique depuis `main` via la CI.
- [ ] `public/_headers` (CSP de T13) si l’hébergeur le gère ; sinon la balise `<meta>` suffit (GitHub Pages n’accepte pas d’en-têtes personnalisés).
- [ ] Titre, description et favicon ; aucune ressource externe ; retour propre à l’accueil si l’URL est inconnue.
- [ ] README : lien du site, lancement en local, **comment vérifier la confidentialité**.

## Critères d’acceptation

- [ ] Un clic sur « Essayer avec des données fictives » affiche 21 550 DA bloqués, quelle que soit la date du jour.
- [ ] Le site est en ligne ; onglet Réseau vide après le chargement ; mode avion OK sur la version en ligne.
- [ ] La CI déploie automatiquement après une fusion sur `main` ; un build en échec ne déploie pas.
- [ ] Les fichiers de démo sont identiques aux originaux de `test-data/` (test).

## Comment tester

Ouvre le site sur ton téléphone, clique sur le mode démo, coupe le réseau, recharge. Vérifie le lien depuis un navigateur privé.

## Pour la revue

Pas de `fetch` caché dans le mode démo, secrets absents du dépôt, README exact.

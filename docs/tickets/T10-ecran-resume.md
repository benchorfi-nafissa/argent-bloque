# T10 — Écran résumé

- **Priorité :** Must · **Estimation :** 4,5 h · **Semaine :** 2 · **Dépend de :** T03, T08, T09
- **Branche suggérée :** `ticket/T10-ecran-resume`

## Contexte

C’est l’écran pour lequel tout le reste existe. Sur un téléphone (360 × 640), **sans défiler**, le vendeur doit voir les trois chiffres qui comptent : argent bloqué, dont en retard, reçu en moins.

## Travail à faire

- [ ] Sélecteurs mémoïsés `selectParcels`, `selectDerived`, `selectSummary` (état + réglages + `today`).
- [ ] `KpiCards` : trois grandes cartes (**Argent bloqué** avec le nombre de colis ; **dont en retard** avec le nombre de colis ; **Reçu en moins** avec le nombre de colis), puis des cartes secondaires : attendu, déjà reçu, taux de retour (nombre de retours), coût des retours, délai moyen de reversement.
- [ ] `CourierTable` : livreur, livrés, retournés, bloqué, en retard, reçu en moins, délai moyen ; triée par « bloqué » décroissant.
- [ ] `ParcelsTable` : n° de suivi, livreur, état (libellé français), montant attendu, jours d’attente **ou** écart ; filtres (Tous · Bloqués · En retard · Reçus en moins · Retournés · Avec anomalie) ; recherche par n° de suivi ; tri par défaut : en retard d’abord, jours d’attente décroissants ; pagination de 50 lignes.
- [ ] `AnomaliesList` (« À vérifier ») : chaque code avec son nombre et une explication en français ; les anomalies d’import affichent les numéros de ligne (repliable).
- [ ] État vide : « Importe un fichier pour voir ton argent bloqué » + bouton vers l’import.
- [ ] Formats : `Intl.NumberFormat('fr-FR')` + « DA » ; dates `jj/mm/aaaa`. L’état ne se lit pas qu’à la couleur (texte ou icône en plus).

## Critères d’acceptation

- [ ] Avec `01`, `02`, `03` importés **via l’interface** : 21 550 DA bloqués, dont 15 600 DA en retard (4 colis), 450 DA reçus en moins (1 colis), 39 150 DA attendus, 17 150 DA déjà reçus, 18,2 % de retours (2), 1 350 DA de coût des retours, 7,75 jours de délai moyen. (Mêmes chiffres que la feuille Google Sheet.)
- [ ] Tableau par livreur : Maystro 3 / 0 / 10 200 / 4 250 / 0 / 6 j ; Yalidine 4 / 1 / 6 800 / 6 800 / 0 / 7,5 j ; ZR Express 2 / 1 / 4 550 / 4 550 / −450 / 10 j.
- [ ] Filtres, tri et recherche fonctionnent (tests Testing Library sur au moins deux filtres).
- [ ] Changer le délai dans les réglages met le résumé à jour sans ré-import.
- [ ] `08` (5 000 colis) : normalisation + calcul en moins de 2 s (test chronométré, indicatif) et résultat égal à `08_gros_fichier.summary.json` ; la première page s’affiche sans à-coup.
- [ ] Aucun nom, téléphone ou adresse affiché (test avec `01`).
- [ ] À 360 px : cartes en colonne, tableaux qui défilent dans leur conteneur, trois KPI principaux visibles sans défilement.

## Comment tester

Importe `01`, `02`, `03` puis compare chaque chiffre à `test-data/README.md`. Charge `04` seul : le bloc « À vérifier » liste 8 types d’anomalies. Charge `08` et manipule les filtres.

## Pour la revue

Aucune règle métier dans les composants, mémoïsation, accessibilité des tableaux (`<th scope>`), lisibilité sur petit écran.

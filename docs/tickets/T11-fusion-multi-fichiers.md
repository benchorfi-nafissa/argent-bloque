# T11 — Fusion de plusieurs fichiers

- **Priorité :** Must · **Estimation :** 2,5 h · **Semaine :** 2 · **Dépend de :** T10
- **Branche suggérée :** `ticket/T11-fusion`

## Contexte

La valeur du produit, c’est de voir **tous les livreurs d’un coup**. Chaque fichier devient un dataset ; le résumé fusionne les datasets prêts.

## Travail à faire

- [ ] `DatasetList` (sur l’écran des fichiers et en haut du résumé) : livreur, nom du fichier, nombre de colis, nombre d’anomalies, bouton « Retirer ».
- [ ] Bouton « Ajouter un fichier » depuis le résumé : repasse par import → colonnes → statuts avec un autre livreur ; le résumé reste accessible.
- [ ] `selectParcels` : concatène les colis des datasets `ready`, **déduplique** sur (livreur + n° de suivi) en gardant le premier, et compte un `DUPLICATE` par doublon écarté.
- [ ] Message « n doublons ignorés » sur le résumé quand il y en a.
- [ ] Actions `REMOVE_DATASET` et `RESET_ALL` ; bouton « Tout effacer » avec confirmation **dans la page** (pas de `confirm()` natif).

## Critères d’acceptation

- [ ] `01`, `02`, `03` importés dans **n’importe quel ordre** donnent le résumé de `01_02_03_merge.summary.json`.
- [ ] Ré-importer `01` une seconde fois (même livreur) : 5 doublons ignorés, totaux inchangés.
- [ ] Un même n° de suivi chez deux livreurs différents n’est **pas** un doublon (test).
- [ ] Retirer un dataset met le résumé à jour immédiatement.
- [ ] « Tout effacer » vide l’état : plus aucun dataset ni colis en mémoire (test du reducer).

## Comment tester

Importe les trois fichiers dans l’ordre `03`, `01`, `02`, puis `02`, `03`, `01` : mêmes chiffres. Ré-importe `02`. Retire `03`. Clique « Tout effacer ».

## Pour la revue

Où a lieu la déduplication (une seule fois, dans le sélecteur), immutabilité du reducer, clarté des messages.

# T17 — Profils d’association

- **Priorité :** *Should* · **Estimation :** 2 h · **Semaine :** 2 · **Dépend de :** T06, T08
- **Branche suggérée :** `ticket/T17-profils`

## Contexte

Un vendeur ré-importe chaque semaine le même type de fichier : l’outil doit s’en souvenir **sans jamais garder de données**.

## Travail à faire

- [ ] `mapping/profiles.ts` : la signature d’un fichier = ses en-têtes normalisés (minuscules, sans accents) joints puis réduits en une empreinte simple (un identifiant, pas un secret). Stockage `localStorage`, clé `argent-bloque:profiles:v1` : `signature → { courier, columns (noms d’en-tête), statuses (valeur normalisée → catégorie) }`.
- [ ] À l’import, si la signature est connue : proposer « Utiliser l’association enregistrée » (pré-remplit colonnes **et** statuts ; l’utilisateur peut encore corriger).
- [ ] À la validation des statuts : case « Se souvenir de cette association », cochée par défaut.
- [ ] Boutons « Oublier ce profil » et « Oublier tous les profils » (page Confidentialité, T13).

## Critères d’acceptation

- [ ] Après un premier import de `01` avec « se souvenir », un second import de `01` pré-remplit tout : résumé atteint en 2 clics.
- [ ] Le stockage ne contient **que** des noms de colonnes, des libellés de statut et le nom du livreur : test qui vérifie qu’aucun montant, date ni n° de suivi n’y figure.
- [ ] Un fichier aux en-têtes différents n’utilise pas le profil.
- [ ] « Oublier » vide réellement le stockage (test).
- [ ] La page Confidentialité mentionne ce stockage.

## Comment tester

Importe `01` deux fois, puis `02`. Ouvre les outils de développement → Stockage et lis la clé des profils : rien d’autre que des noms de colonnes.

## Pour la revue

Ce qui est stocké (strictement le minimum), robustesse de la lecture, version de la clé (`v1`).

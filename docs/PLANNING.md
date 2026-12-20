# PLANNING — v0 en 2 semaines + point de contrôle de la semaine 3

## 1. Hypothèses de capacité

- Semaine de travail algérienne : **dimanche → jeudi**. 5 h de développement par jour = 25 h par semaine, **50 h au total**.
- Les estimations sont du temps de développement, **revue exclue** (compte 15 à 30 minutes d’échange par ticket).
- Backlog **Must : 41 h** → 9 h de marge (18 %).
- *À confirmer : si ta capacité réelle est plus basse, on coupe le périmètre (§5), jamais la qualité.*
- Le vendredi et le samedi servent de rattrapage éventuel. Le 1er janvier tombe un vendredi.

## 2. Calendrier

| Jour | Date | Tickets (heures) | Livrable visible |
|---|---|---|---|
| 1 | dim. 20/12 | T01 (2 h) + T02 (3 h) | Dépôt + CI verte ; tests de parsing verts |
| 2 | lun. 21/12 | T03 (4,5 h) + 0,5 h de marge | **M1** — Tests du moteur verts sur `expected/01_02_03_merge` |
| 3 | mar. 22/12 | T04 (2,5 h) + T05 (2,5 h) | Lecture des formats CSV (séparateurs, encodages) |
| 4 | mer. 23/12 | T05 (0,5 h) + T06 (4 h) + 0,5 h de marge | **M2** — Je dépose `01`, `02`, `03` : aperçu + colonnes devinées |
| 5 | jeu. 24/12 | T07 (2,5 h) + T08 (2,5 h) | Colis normalisés pour les 3 fichiers |
| 6 | dim. 27/12 | T08 (0,5 h) + T09 (1 h) + T10 (3,5 h) | **M3** — Import complet + réglages |
| 7 | lun. 28/12 | T10 (1 h) + T11 (2,5 h) + T12 (1,5 h) | **M4** — « 21 550 DA bloqués » avec les 3 fichiers fusionnés |
| 8 | mar. 29/12 | T12 (1,5 h) + T13 (1,5 h) + T14 (2 h) | **M5** — Rapport PDF + texte WhatsApp |
| 9 | mer. 30/12 | T14 (0,5 h) + T15 (1,5 h) + T16 (3 h, *Should*) | **M6** — v0 en ligne + mode démo ; import Excel |
| 10 | jeu. 31/12 | T17 (2 h) + T18 (1,5 h) + 1,5 h de correctifs | Gel de la v0 (tag `v0.1.0`) |

À la fin de chaque jalon, **une capture d’écran ou une vidéo de 30 secondes** : c’est ta preuve d’avancement, et la matière de la communication.

## 3. Semaine 3 — bêta et point de contrôle

| Jour | Date | Action |
|---|---|---|
| dim. | 03/01 | Envoi du lien aux inscrits (5 à 10 vendeurs) ; correction des bugs remontés |
| lun. → mer. | 04–06/01 | Suivi de 3 à 5 vendeurs : observer une session, puis poser les 4 questions ci-dessous |
| jeu. | 07/01 | **Point de contrôle** : décision Go / Pivot / Stop |

**Les 4 questions :** (1) Quel chiffre « argent bloqué » s’affiche, et est-ce cohérent avec ce que tu pensais ? (2) Combien de colis en retard et reçus en moins ? (3) As-tu découvert quelque chose que tu ne savais pas ? Quoi ? (4) Combien paierais-tu par mois pour garder l’historique et ne plus importer à la main ?

## 4. Point de contrôle (jeudi 07/01/2027)

| Critère | Seuil pour un « Go » | Mesure |
|---|---|---|
| Usage réel | Au moins 3 vendeurs ont importé **leurs vrais fichiers** | Observation, réponses |
| Valeur | Au moins 2 ont découvert un retard ou un écart qu’ils ignoraient | Question 3 |
| Prix | Au moins 3 acceptent 2 500 DA/mois ou plus pour historique + synchronisation | Question 4, avec un engagement écrit (message) |
| Technique | Tickets Must terminés, 0 bug bloquant, 0 requête réseau | Revue |

**Décisions possibles**
- **Go** : on ouvre la v1 (comptes optionnels, synchronisation, import automatique à étudier).
- **Pivot** : l’usage est bon mais pas le prix, ou le besoin est ailleurs (par exemple la douleur « messages ») → on réévalue avec les chiffres.
- **Stop** : personne n’utilise l’outil avec ses vrais fichiers.
- Si **H1 est fausse** (aucun vendeur ne peut exporter) : on change d’entrée (collage, saisie, autre produit) avant tout nouveau code.

Règle : **pas de nouveau code avant le point de contrôle**, sauf correction de bugs.

## 5. Ordre de coupe si on prend du retard

1. T20, T19 (*Could*) → 2. T18 → 3. T17 → 4. T16 → 5. T14 allégé (on garde l’accessibilité de base et le 360 px) → 6. T12 réduit au texte copiable (on garde l’impression pour la v0.1).
**On ne coupe jamais :** T03, T07, T08, T10, T13.

## 6. Piste communication (hors code, en parallèle)

| Semaine | Action | Livrable |
|---|---|---|
| S1 | Demander à 3 vendeurs les **noms de colonnes** de leur export (une capture sans données) **avant mercredi 23/12** (T06) ; recopier les noms dans `docs/formats-observes.md` | Fichier texte, **aucune donnée dans le dépôt** |
| S1 | Formulaire d’inscription + 3 posts avec le Sheet (« bêta de l’import automatique, places limitées ») | Formulaire publié, 3 posts |
| S2 | Vidéo de démo de 45 s dès M4 (lun. 28/12), tournée avec `?today=2026-12-15` et les données fictives | 1 vidéo |
| S2 | 2 posts avec la vidéo ; objectif indicatif : 15 inscrits | Liste d’attente |
| S3 | Invitations bêta, collecte des 4 réponses | Tableau de résultats |

## 7. Rituels

- **Point quotidien (5 min, par message)** : fait hier · prévu aujourd’hui · bloqué.
- **Revue à chaque ticket** (voir `REVIEW.md`).
- **Backlog = vérité** : toute nouvelle idée devient un ticket « idée » ; elle n’entre jamais dans une PR en cours.
- **Si tu bloques plus d’une heure** : envoie la question, ce que tu as essayé, et le test qui échoue.

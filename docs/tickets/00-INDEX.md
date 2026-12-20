# Backlog — dans l’ordre de réalisation

*Must* = nécessaire à la v0 · *Should* = si le temps le permet (ordre de coupe dans `PLANNING.md` §5) · *Could* = bonus.

| ID | Ticket | Priorité | Estim. | Dépend de | Jour prévu |
|---|---|---|---|---|---|
| [T01](T01-scaffold-et-outillage.md) | Scaffold et outillage | Must | 2 h | — | 1 |
| [T02](T02-parsing-montants-et-dates.md) | Parsing des montants et des dates | Must | 3 h | T01 | 1 |
| [T03](T03-moteur-de-calcul.md) | Moteur de calcul | Must | 4,5 h | T01, T02 | 2 |
| [T04](T04-lecture-csv.md) | Lecture CSV et collage | Must | 2,5 h | T01 | 3 |
| [T05](T05-ecran-import.md) | Écran d’import | Must | 3 h | T04 | 3–4 |
| [T06](T06-association-des-colonnes.md) | Association des colonnes | Must | 4 h | T02, T05 | 4 |
| [T07](T07-normalisation-des-lignes.md) | Normalisation des lignes | Must | 2,5 h | T02, T03, T06 | 5 |
| [T08](T08-association-des-statuts.md) | Association des statuts | Must | 3 h | T06, T07 | 5–6 |
| [T09](T09-reglages.md) | Réglages et date du jour | Must | 1 h | T01, T03 | 6 |
| [T10](T10-ecran-resume.md) | Écran résumé | Must | 4,5 h | T03, T08, T09 | 6–7 |
| [T11](T11-fusion-multi-fichiers.md) | Fusion de plusieurs fichiers | Must | 2,5 h | T10 | 7 |
| [T12](T12-rapport-partageable.md) | Rapport partageable | Must | 3 h | T10 | 7–8 |
| [T13](T13-garanties-de-confidentialite.md) | Garanties de confidentialité | Must | 1,5 h | T05 | 8 |
| [T14](T14-qualite-erreurs-accessibilite-mobile.md) | Qualité : erreurs, accessibilité, mobile | Must | 2,5 h | T10, T12 | 8–9 |
| [T15](T15-deploiement-et-demo.md) | Déploiement et mode démo | Must | 1,5 h | T12, T13 | 9 |
| [T16](T16-import-xlsx.md) | Import XLSX | Should | 3 h | T04, T07 | 9 |
| [T17](T17-profils-de-mapping.md) | Profils d’association | Should | 2 h | T06, T08 | 10 |
| [T18](T18-export-csv-a-relancer.md) | Export CSV des colis à relancer | Should | 1,5 h | T12 | 10 |
| [T19](T19-pwa-hors-ligne.md) | PWA hors-ligne | Could | 2 h | T15 | — |
| [T20](T20-tests-e2e.md) | Tests de bout en bout | Could | 3 h | T15 | — |

Total *Must* : 41 h · *Should* : 6,5 h · *Could* : 5 h.

Chaque ticket suit le même plan : **Contexte · Travail à faire · Critères d’acceptation · Comment tester · Pour la revue**.

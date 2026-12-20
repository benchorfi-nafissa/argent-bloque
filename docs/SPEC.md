# SPEC — Argent bloqué, v0

**Statut :** figée pour la v0 · **Version :** 1.0 · **Date :** 19/12/2026

## 1. Objectif

Permettre à un vendeur en ligne payé à la livraison (COD) de voir, en moins de 2 minutes, sans compte et sans envoyer le moindre fichier :

- combien d’argent ses livreurs lui doivent encore (« argent bloqué ») ;
- quels reversements sont en retard ;
- quels reversements sont inférieurs à ce qui était attendu ;
- combien lui coûtent les retours.

L’application lit les exports de ses livreurs **dans le navigateur**. Rien n’est envoyé, rien n’est conservé.

## 2. Utilisateur cible

Vendeur indépendant (Facebook, Instagram, TikTok, WhatsApp) :

- 30 à 300 colis par mois, au moins deux sociétés de livraison ;
- utilise surtout son téléphone Android, peu à l’aise avec les outils techniques ;
- méfiant sur ses données (peu de traces, pas toujours de registre de commerce) ;
- langue : français (arabe hors v0).

Il n’a ni le temps ni l’envie de configurer quoi que ce soit : l’association des colonnes doit être **devinée, puis confirmée en un clic**.

## 3. Hypothèses à valider

| # | Hypothèse | Statut | Comment la tester | Quand |
|---|---|---|---|---|
| H1 | Le vendeur peut exporter ses colis et paiements depuis le tableau de bord du livreur (CSV, Excel) ou copier le tableau | **Non vérifiée** | Demander à 3 vendeurs une capture des colonnes de l’export, sans aucune donnée | Semaine 1 |
| H2 | L’export contient : n° de suivi, statut, montant à encaisser, date de livraison, date et montant du reversement | **Non vérifiée** | Même capture | Semaine 1 |
| H3 | « Rien ne quitte mon appareil » réduit la méfiance | Plausible | Observer si 3 vendeurs utilisent leurs vrais fichiers | Semaine 3 |
| H4 | Le vendeur paierait au moins 2 500 DA/mois pour une version avec historique et synchronisation | À tester | Question de prix au point de contrôle | Semaine 3 |
| H5 | Un retour coûte au vendeur 100 % des frais de livraison | **Non vérifiée** | Question aux vendeurs ; le réglage est modifiable | Semaine 3 |

Si H1 ou H2 est fausse, on adapte l’import (collage, autres colonnes) **avant** d’investir dans l’interface.

## 4. Périmètre v0 (inclus)

1. Import d’un ou plusieurs fichiers : CSV (dépôt ou sélection) et copier-coller d’un tableau. XLSX = *Should* (T16).
2. Association des colonnes et des statuts (une fois par fichier).
3. Réglages : délai normal de reversement, frais déduits ou non, frais de retour, tolérance d’écart.
4. Résumé : global, par livreur, liste des colis filtrable.
5. Fusion de plusieurs fichiers (un par livreur).
6. Rapport partageable : impression / PDF et texte copiable (§8).
7. Mode démo avec données fictives.
8. Garanties de confidentialité vérifiables (§6).

## 5. Hors périmètre v0

Compte ou connexion · serveur ou base de données · historique entre deux visites · API des livreurs · IA et messages clients · paiement ou abonnement · multi-utilisateur · arabe / RTL · notifications · analytics · fichiers `.xls` (ancien format) et PDF · PWA hors-ligne (*Could*, T19).

**Marge et coût d’achat : hors périmètre.** La feuille Google Sheet calculait une marge, mais un export livreur ne contient pas le coût d’achat des produits. Le résumé de la v0 reprend donc tous les chiffres de la feuille **sauf la marge** (ADR-005).

## 6. Contraintes non négociables

| # | Contrainte | Vérification |
|---|---|---|
| C1 | Aucune requête réseau applicative (`fetch`, XHR, WebSocket, beacon) | Règle ESLint + onglet Réseau vide (T13) |
| C2 | Aucune donnée de colis conservée : mémoire uniquement, effacée à la fermeture de l’onglet | Test : `localStorage` / `sessionStorage` ne contiennent aucun colis (T13) |
| C3 | Pas de compte, cookie, analytics, ni CDN (polices, scripts) | Revue du build (T13) |
| C4 | Le tableau brut est supprimé de la mémoire dès la normalisation ; seules les colonnes associées sont gardées | Test du reducer (T08) |
| C5 | Les colonnes personnelles (nom, téléphone, adresse) ne sont jamais proposées à l’association, jamais affichées dans le résumé ni le rapport | Revue UI + test (T06, T12) |
| C6 | Mobile d’abord : utilisable à 360 px de large | Test manuel (T14) |
| C7 | 5 000 lignes importées et résumées en moins de 2 s sur un PC courant | Fichier `08_…csv` (T10) |
| C8 | Hébergement statique gratuit | T15 |

Seuls les **réglages** (T09) et les **profils d’association** — noms de colonnes uniquement (T17) — peuvent être gardés dans `localStorage`.

## 7. Règles de calcul

**Définitions.**
- *Montant à encaisser (COD)* : somme payée par le client au livreur à la livraison.
- *Reversement* : paiement du livreur au vendeur. Un colis livré est **payé** dès qu’une date **ou** un montant de reversement est présent.

**Entrées par colis (après normalisation) :** livreur, n° de suivi, statut (`delivered` | `returned` | `in_progress`), montant à encaisser, frais de livraison, date de livraison, date de reversement, montant reversé. Dates en `AAAA-MM-JJ`, montants en DA.

**Réglages (valeurs par défaut) :** délai normal `7` jours · frais déduits du reversement `oui` · frais de retour `100 %` des frais de livraison · tolérance d’écart `0` DA · date du jour = date du navigateur (modifiable par `?today=AAAA-MM-JJ`).

| Règle | Définition |
|---|---|
| R1 | **Ordre des vérifications par ligne :** (1) ligne vide → ignorée en silence ; (2) pas de n° de suivi → ignorée + anomalie `MISSING_TRACKING` ; (3) statut vide ou associé à « ignorer » → ignorée, comptée dans les « lignes ignorées » ; (4) doublon (même livreur + même n° de suivi) → on garde la première occurrence, les autres sont ignorées + anomalie `DUPLICATE` ; (5) valeur non vide mais illisible (montant, date) → valeur absente + anomalie `UNPARSEABLE_VALUE`. |
| R2 | **Montant attendu** (colis livré) = montant à encaisser − (frais de livraison si « frais déduits » = oui, sinon 0). Montant à encaisser absent : attendu = 0 (sans déduire les frais) + anomalie `MISSING_COD`. Frais absents = 0. |
| R3 | **Jours d’attente** (livré, non payé, date de livraison connue) = max(0, date du jour − date de livraison). |
| R4 | **État du reversement** d’un colis livré : `waiting` (non payé, jours d’attente ≤ délai) · `late` (non payé, jours d’attente > délai) · `unknown_date` (non payé, pas de date de livraison) · `received` · `short_paid` (payé, écart < −tolérance) · `received_unknown_amount` (date de reversement sans montant). Un colis non livré a l’état `not_applicable`. |
| R5 | **Écart** = montant reversé − montant attendu (si le montant reversé existe). Seuls les écarts `short_paid` (négatifs) sont additionnés : « reçu en moins ». |
| R6 | **Délai de reversement** = date de reversement − date de livraison, si les deux existent et si le résultat est ≥ 0. |
| R7 | **Argent bloqué** = somme des montants attendus des colis livrés en `waiting`, `late` ou `unknown_date`. **En retard** = sous-ensemble `late`. |
| R8 | **Retour :** coût = frais de livraison × frais de retour (%). Taux de retour = retournés ÷ (livrés + retournés), 0 si le dénominateur est 0. |
| R9 | Les colis `in_progress` sont seulement comptés. |
| R10 | **Anomalies au calcul :** `MISSING_COD`, `MISSING_DELIVERY_DATE`, `MISSING_PAYOUT_AMOUNT`, `PAYOUT_BEFORE_DELIVERY` (reversement avant livraison : exclu du délai moyen), `FUTURE_DATE` (livraison après la date du jour : jours d’attente = 0). |

**Résumé global (champs) :** `delivered`, `returned`, `inProgress`, `expectedTotal`, `receivedTotal`, `blockedTotal`, `blockedCount`, `lateTotal`, `lateCount`, `waitingCount`, `unknownDateCount`, `shortPaidTotal`, `shortPaidCount`, `returnRate`, `returnCostTotal`, `avgPayoutDelayDays`, plus `anomalies` (compte par code). Le même bloc existe par livreur.

> Les valeurs de référence sont dans `test-data/expected/`. En cas de désaccord entre le code et ces fichiers, **cette section fait foi**. Si les fichiers te paraissent faux, ouvre un ticket de correction.

## 8. Rapport partageable

Trois formes, toutes générées dans le navigateur, **sans aucune donnée personnelle** (uniquement n° de suivi, livreur, montants, dates, états) :

1. **Impression / PDF** (`window.print()`) : une page A4 — date, réglages utilisés, chiffres clés, tableau par livreur, liste « Colis à relancer » (en retard ou reçus en moins), pied de page « Rapport généré dans le navigateur. Aucune donnée n’a été envoyée. »
2. **Texte copiable** (WhatsApp) : 8 lignes environ (modèle dans T12).
3. **CSV des colis à relancer** (*Should*, T18), à envoyer au livreur.

## 9. Critères de succès de la v0

**Fonctionnels**
- Avec `test-data/01`, `02` et `03` importés, le résumé affiche **21 550 DA bloqués**, dont 15 600 DA en retard (4 colis), 450 DA reçus en moins, 18,2 % de retours.
- Un utilisateur qui découvre l’outil arrive au résumé en moins de 2 minutes avec son fichier.

**Confiance**
- Aucune requête réseau après le chargement de la page ; l’application fonctionne en mode avion.

**Produit (point de contrôle de la semaine 3)**
- Au moins 3 vendeurs l’utilisent avec leurs vrais fichiers ;
- au moins 2 y découvrent un retard ou un écart qu’ils ne connaissaient pas ;
- au moins 3 acceptent de payer 2 500 DA/mois ou plus pour une version avec historique et synchronisation.

## 10. Risques et questions ouvertes

| # | Risque | Parade |
|---|---|---|
| K1 | Formats d’export réels inconnus (H1, H2) | Association générique des colonnes + collage ; captures des en-têtes dès la semaine 1 |
| K2 | L’export ne contient pas la date ou le montant du reversement : seul « l’argent bloqué » est calculable | L’outil le détecte et l’explique (anomalies) ; on le saura à la semaine 1 |
| K3 | Ambiguïté sur le « montant à encaisser » (avec ou sans frais de livraison) | Réglage « frais déduits » + aide contextuelle ; à valider avec les vendeurs |
| K4 | Écrans trop longs sur téléphone | Test à 360 px dès T05 |
| K5 | Dérive de périmètre | Toute idée devient un ticket au backlog, jamais un ajout dans une PR |

## 11. Glossaire

**COD** : paiement à la livraison. **Reversement** : paiement du livreur au vendeur. **Argent bloqué** : argent encaissé par le livreur et pas encore reversé. **DA** : dinar algérien. **Colis à relancer** : colis en retard ou reversés en dessous du montant attendu.

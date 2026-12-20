# Jeux de test fictifs

> ⚠️ **Tout est inventé** : noms (`Client Test 01`…), téléphones (`0000000001`…), montants, numéros de suivi. Les formats **ne reproduisent pas** les vrais exports de Yalidine, ZR Express ou Maystro (hypothèse H1 non vérifiée). Ils servent à tester la **robustesse** de l’import : séparateurs, encodages, formats de nombres et de dates, préambules, lignes parasites.
> Les colonnes `client` et `telephone` sont là **volontairement** : elles ne doivent jamais être proposées à l’association, affichées ni exportées (contrainte C5).

**Horloge de référence : 2026-12-15.** Réglages par défaut : délai 7 jours, frais déduits du reversement, frais de retour 100 %, tolérance 0 DA.

## Chaîne de tests

Un ticket = une étape = un jeu de fichiers « de référence » :

| Étape | Entrée | À comparer à | Ticket |
|---|---|---|---|
| Lecture | fichier brut | `mappings/*.json` → bloc `expected` | T04 |
| Normalisation | fichier + `mappings/*.json` | `normalized/*.parcels.json` | T07 |
| Calcul | `normalized/*.parcels.json` + réglages + horloge | `expected/*.summary.json` | T03 |

## Conventions

- `null` dans un JSON = valeur absente (`undefined` en TypeScript).
- `headerRow` : numéro (à partir de 1) de la ligne d’en-tête **parmi les lignes non vides** du fichier, préambule compris.
- `rowNumber` (anomalies) : position à partir de 1 dans `RawTable.rows` (lignes non vides, **en-tête et préambule exclus**).
- Dans `mappings/*.json`, `columns` utilise les **noms d’en-tête** ; ton helper de test les convertit en indices. `statuses` : clé = valeur brute passée en `trim` + minuscules + espaces multiples réduits.
- Montants en DA, dates `AAAA-MM-JJ`. Les `parcels` de `expected/*.json` sont les colis **après** calcul (`payoutState`, `daysWaiting`, `gap`…), pratiques pour déboguer.

## Fichiers

| Fichier | Particularités | Livreur | Lignes | En-tête (ligne) |
|---|---|---|---|---|
| `01_yalidine_fictif.csv` | UTF-8, virgule, dates ISO, montants entiers, statuts `Livré` / `Retourné au vendeur`, colonnes personnelles (`client`, `telephone`) | Yalidine | 5 | 1 |
| `02_zrexpress_fictif.csv` | Point-virgule, fins de ligne Windows (CRLF), virgule décimale (`6500,00`), dates `jj/mm/aaaa`, statuts anglais (`Delivered`, `Returned`, `In transit`) | ZR Express | 4 | 1 |
| `03_maystro_fictif.csv` | UTF-8 **avec BOM**, 2 lignes de préambule + 1 ligne vide avant l’en-tête (3e ligne non vide), milliers entre guillemets (`"3,500"`), dates avec heure (`24-11-2026 09:12`), statuts en minuscules, ligne `Total` en bas (statut vide → ignorée) | Maystro | 4 | 3 |
| `04_cas_limites_fictif.csv` | Cas limites (voir tableau ci-dessous) | Autre | 15 | 1 |
| `05_windows1252_fictif.csv` | Encodé en **Windows-1252** (pas UTF-8), point-virgule, CRLF. `Livré`, `Retourné`, `Livré à domicile` doivent s’afficher sans `Ã©` | Autre | 3 | 1 |
| `06_collage_fictif.txt` | Texte collé depuis un tableau web : tabulations, espaces dans les milliers (`6 500`), dates `jj/mm/aaaa` | Autre | 4 | 1 |
| `07_export_fictif.xlsx` | XLSX : 2 lignes de titre + 1 ligne vide avant l’en-tête (3e ligne non vide), vraies cellules date et nombre. Doit donner **exactement les mêmes colis que 02** (Should, T16) | ZR Express | 4 | 3 |
| `08_gros_fichier_5000_fictif.csv` | 5 000 colis générés (graine fixe) pour la performance (contrainte C7) | Autre | 5000 | 1 |

(`Lignes` = lignes de données, en-tête exclu, lignes vides exclues. Le bloc `expected` de chaque `mappings/*.json` donne le séparateur, l’encodage, le BOM, les en-têtes et le nombre de lignes à retrouver au ticket T04.)

## Résultats attendus

### `01` + `02` + `03` fusionnés — `expected/01_02_03_merge.summary.json`

Ce sont **exactement les mêmes chiffres** que la démo de la feuille Google Sheet « Argent bloqué » (sauf la marge, hors périmètre v0). Aucune anomalie.

| Indicateur | Valeur |
|---|---|
| Colis livrés | 9 |
| Colis retournés | 2 |
| Colis en cours | 1 |
| Montant attendu (DA) | 39 150 |
| Déjà reçu (DA) | 17 150 |
| **Argent bloqué (DA)** | 21 550 |
| Colis bloqués | 5 |
| dont en retard (DA) | 15 600 |
| Colis en retard | 4 |
| Colis en attente (pas encore en retard) | 1 |
| Colis livrés sans date de livraison | 0 |
| Reçu en moins (DA) | -450 |
| Colis reçus en moins | 1 |
| Taux de retour | 18,18 % |
| Coût des retours (DA) | 1 350 |
| Délai moyen de reversement (jours) | 7,75 |

| Livreur | Livrés | Retournés | Bloqué (DA) | En retard (DA) | Reçu en moins (DA) | Délai moyen (j) |
|---|---|---|---|---|---|---|
| Maystro | 3 | 0 | 10 200 | 4 250 | 0 | 6,0 |
| Yalidine | 4 | 1 | 6 800 | 6 800 | 0 | 7,5 |
| ZR Express | 2 | 1 | 4 550 | 4 550 | -450 | 10,0 |

### `04` — cas limites — `expected/04_cas_limites.summary.json`

| Ligne (`rowNumber`) | Colis | Ce que ça teste | Résultat attendu (réglages par défaut) |
|---|---|---|---|
| 1 | EDG-001 | Cas normal | reçu, délai 4 j |
| 2 | EDG-002 | Écart de 1 DA (4 499 reçus pour 4 500 attendus) | `short_paid` (−1) ; avec tolérance 1 : `received` |
| 3 | EDG-003 | Livré le 08/12 → 7 jours d’attente | `waiting` (7 n’est pas > 7) |
| 4 | EDG-004 | Livré le 07/12 → 8 jours d’attente | `late` |
| 5 | EDG-005 | Pas de date de livraison, non payé | `unknown_date` + `MISSING_DELIVERY_DATE` |
| 6 | EDG-006 | Reversement (09/12) avant livraison (10/12) | `received` + `PAYOUT_BEFORE_DELIVERY` (exclu du délai moyen) |
| 7 | EDG-007 | Livraison le 20/12, dans le futur | `waiting`, 0 jour + `FUTURE_DATE` |
| 8 | EDG-008 | Colis retourné | coût de retour 450 DA |
| 9 | EDG-009 | Montant à encaisser vide | attendu 0, `late` + `MISSING_COD` |
| 10 | EDG-010 | Date de reversement sans montant | `received_unknown_amount` + `MISSING_PAYOUT_AMOUNT` |
| 11 | EDG-001 (2e fois) | Doublon (même livreur, même n° de suivi) | ignoré + `DUPLICATE` |
| 12 | (sans n° de suivi) | Ligne non vide sans n° de suivi | ignorée + `MISSING_TRACKING` |
| 13 | EDG-013 | Statut `Annulé` associé à « ignorer » | ignorée (`ignoredCount` = 1) |
| — | (ligne vide) | Ligne vide dans le fichier | ignorée en silence, **ne compte pas** dans `rowNumber` |
| 14 | EDG-015 | Montants `"1 500 DA"` et `"200 DA"` | attendu 1 300, `late` |
| 15 | EDG-016 | Montant illisible `12x00` | `UNPARSEABLE_VALUE` (champ `codAmount`) + `MISSING_COD`, `late` |

Anomalies attendues (réglages par défaut) : `DUPLICATE` ×1, `FUTURE_DATE` ×1, `MISSING_COD` ×2, `MISSING_DELIVERY_DATE` ×1, `MISSING_PAYOUT_AMOUNT` ×1, `MISSING_TRACKING` ×1, `PAYOUT_BEFORE_DELIVERY` ×1, `UNPARSEABLE_VALUE` ×1.

| Indicateur | Valeur |
|---|---|
| Colis livrés | 11 |
| Colis retournés | 1 |
| Colis en cours | 0 |
| Montant attendu (DA) | 25 500 |
| Déjà reçu (DA) | 11 199 |
| **Argent bloqué (DA)** | 11 700 |
| Colis bloqués | 7 |
| dont en retard (DA) | 3 900 |
| Colis en retard | 4 |
| Colis en attente (pas encore en retard) | 2 |
| Colis livrés sans date de livraison | 1 |
| Reçu en moins (DA) | -1 |
| Colis reçus en moins | 1 |
| Taux de retour | 8,33 % |
| Coût des retours (DA) | 450 |
| Délai moyen de reversement (jours) | 5,0 |

Variantes de réglages (`expected/04_cas_limites.variants.json`) :

| Variante | Réglage modifié | Ce qui change |
|---|---|---|
| `tolerance1` | tolérance 1 DA | reçus en moins : 0 colis |
| `feesNotDeducted` | frais non déduits | montant attendu : 29 000 DA ; reçus en moins : 3 colis |
| `delay14` | délai normal 14 jours | colis en retard : 0 |

### Autres fichiers

| Fichier | Livrés | Retournés | En cours | Attendu (DA) | Reçu (DA) | Bloqué (DA) | En retard (DA) |
|---|---|---|---|---|---|---|---|
| `05` | 2 | 1 | 0 | 5 700 | 3 500 | 2 200 | 0 |
| `06` | 2 | 1 | 1 | 8 800 | 5 900 | 2 900 | 2 900 |
| `07` (identique à `02`) | 2 | 1 | 1 | 10 400 | 5 400 | 4 550 | 4 550 |
| `08` (5 000 colis) | 3 487 | 788 | 725 | 21 210 300 | 13 977 550 | 7 202 550 | 4 956 350 |

Les résumés complets sont dans `expected/05_…`, `06_…`, `07_…`, `08_…`.

## Comment les utiliser

1. **T04 (lecture)** : compare ce que ton parseur renvoie au bloc `expected` de chaque `mappings/*.json`.
2. **T07 (normalisation)** : applique `columns` + `statuses` + `courier` + `headerRow` au fichier brut, compare à `normalized/*.parcels.json`.
3. **T03 (calcul)** : charge `normalized/*.parcels.json` (sans passer par l’import), applique les réglages et l’horloge, compare à `expected/*.summary.json`.
4. **Régressions** : si un test rouge te semble faux, relis `SPEC.md` §7. En cas de doute sur ces fichiers, ouvre un ticket « correction des données de test » plutôt que de les modifier en silence.

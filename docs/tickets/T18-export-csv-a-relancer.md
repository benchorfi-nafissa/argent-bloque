# T18 — Export CSV des colis à relancer

- **Priorité :** *Should* · **Estimation :** 1,5 h · **Semaine :** 2 · **Dépend de :** T12
- **Branche suggérée :** `ticket/T18-export-csv`

## Contexte

Pour réclamer son argent, le vendeur envoie au livreur la liste des colis concernés.

## Travail à faire

- [ ] `report/toCsv.ts` : `toCsv(derived: DerivedParcel[]): string` — colis `late` ou `short_paid` ; colonnes `livreur;n_suivi;etat;montant_attendu;jours_attente;ecart` ; séparateur `;`, UTF-8 **avec BOM** (pour Excel), fins de ligne `\r\n`. Tri : livreur (ordre alphabétique) puis jours d’attente décroissants.
- [ ] **Protection contre l’injection de formules** : une cellule *texte* qui commence par `=`, `+`, `-`, `@` ou une tabulation est préfixée par `'`. Un montant négatif n’est pas du texte : il n’est pas préfixé.
- [ ] Bouton « Télécharger le CSV » (création locale d’un `Blob` et d’un lien temporaire), fichier `colis-a-relancer-AAAA-MM-JJ.csv`.

## Critères d’acceptation

- [ ] Avec `01` + `02` + `03` : 5 lignes (4 en retard, 1 reçu en moins), dans l’ordre demandé.
- [ ] Un n° de suivi `=1+1` produit `'=1+1` (test) ; l’écart `-450` reste `-450`.
- [ ] Le fichier s’ouvre correctement dans Excel ou LibreOffice, accents compris.
- [ ] Aucune donnée personnelle ; aucune requête réseau.

## Comment tester

Télécharge le fichier, ouvre-le dans un tableur, compare à la liste « Colis à relancer » du rapport imprimé.

## Pour la revue

Échappement des guillemets et du séparateur, protection des formules, nom de fichier.

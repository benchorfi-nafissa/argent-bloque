# T06 — Association des colonnes

- **Priorité :** Must · **Estimation :** 4 h · **Semaine :** 1 · **Dépend de :** T02, T05
- **Branche suggérée :** `ticket/T06-association-colonnes`

## Contexte

Chaque livreur nomme ses colonnes à sa façon (`tracking`, `Réf`, `N° suivi`…). L’outil **devine** l’association, l’utilisateur **confirme ou corrige**. C’est l’écran qui décide si un vendeur arrive au résumé en 2 minutes ou abandonne.

## Travail à faire

- [ ] `mapping/synonyms.ts` : dictionnaire de synonymes par champ (français + anglais), comparaison **sans accents, sans casse, sans ponctuation** (`N° suivi` = `n suivi`). Les données sont séparées de la logique.
- [ ] `mapping/suggestColumns.ts` : `suggestColumns(headers: string[]): Partial<ColumnMapping>`. Une colonne ne sert qu’à un champ ; si deux colonnes sont candidates, ne rien proposer plutôt que se tromper.
- [ ] `features/columns/ColumnMappingScreen.tsx` : une ligne par champ (libellé français, exemple, obligatoire ou non), un `<select>` des colonnes, et sous le select **les 3 premières valeurs** de la colonne choisie.
- [ ] Aperçu de lecture : pour les montants et les dates, afficher la valeur lue (via T02), **surligner** les valeurs illisibles et donner leur nombre.
- [ ] « Continuer » désactivé tant que `trackingId`, `status` et `codAmount` ne sont pas associés ; avertissement si une même colonne sert deux champs.
- [ ] Les colonnes personnelles (nom, téléphone, adresse, wilaya…) n’ont **aucun champ cible** et ne sont jamais suggérées (C5).
- [ ] Action `SET_COLUMN_MAPPING`, puis passage à l’écran des statuts (T08).

**Pièges à tester**
- `Montant`, `COD`, `Montant colis` → `codAmount` ; mais `Montant payé`, `Montant versé`, `Paid amount`, `Montant reçu` → `payoutAmount`.
- `Créé le`, `Created`, `date_creation` ne sont **jamais** proposées pour `deliveredAt` ni `payoutDate`.
- `Frais`, `Delivery fee`, `frais_livraison` → `deliveryFee`.

## Critères d’acceptation

- [ ] Pour `01`, `02`, `03`, `04`, `05`, `06` : `suggestColumns` renvoie exactement les 7 associations de `mappings/*.json` (en-têtes convertis en indices).
- [ ] Chacun des trois pièges ci-dessus a un test.
- [ ] `client`, `telephone`, `Customer`, `Phone`, `Destinataire`, `Wilaya` ne sont suggérées pour aucun champ.
- [ ] Impossible de continuer sans les 3 champs obligatoires (test Testing Library).
- [ ] Les valeurs illisibles sont surlignées et comptées.
- [ ] Utilisable à 360 px ; chaque `<select>` a une étiquette pour les lecteurs d’écran.

## Comment tester

1. Charge `01`, `02`, `03` : les colonnes sont devinées sans rien toucher.
2. Charge `04` : change une association à la main et regarde l’aperçu.
3. Charge un fichier de ton cru avec des en-têtes inattendus (`Col A`, `Col B`…) : rien n’est proposé, tout reste possible à la main.

## Pour la revue

Lisibilité du dictionnaire, faux positifs, accessibilité des `<select>`.

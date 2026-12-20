# T05 — Écran d’import

- **Priorité :** Must · **Estimation :** 3 h · **Semaine :** 1 · **Dépend de :** T04
- **Branche suggérée :** `ticket/T05-ecran-import`

## Contexte

C’est le premier écran que voit un vendeur : il doit rassurer (rien n’est envoyé), accepter un fichier **ou** un tableau collé, et demander **une seule** information : de quel livreur vient le fichier.

## Travail à faire

- [ ] `features/import/ImportScreen.tsx` avec `DropZone` (glisser-déposer + bouton « Choisir un fichier »), `PasteBox` (zone de collage) et `CourierPicker`.
- [ ] Livreur **obligatoire** : liste (Yalidine, ZR Express, Maystro, EMS, Autre) + champ libre pour « Autre ».
- [ ] Aperçu : les 10 premières lignes brutes, le nombre total de lignes, les en-têtes détectés ; la ligne d’en-tête peut être corrigée (T04).
- [ ] Messages clairs : fichier vide, type non pris en charge (`.xls`, `.pdf`, image → « Ouvre le fichier et enregistre-le en CSV ou XLSX, ou copie-colle le tableau »), plus de 20 000 lignes, erreur de lecture.
- [ ] `PrivacyBanner` permanent : « Rien n’est envoyé : tes fichiers restent sur ton appareil. »
- [ ] Action `ADD_DATASET` : le dataset est ajouté à l’état avec `stage = 'imported'` et sa `RawTable`.
- [ ] Bouton « Continuer » vers l’écran des colonnes (T06).

## Critères d’acceptation

- [ ] Glisser-déposer, sélection par bouton et collage fonctionnent.
- [ ] Sans livreur choisi, « Continuer » est désactivé (test Testing Library).
- [ ] Un `.pdf` affiche le message prévu ; un fichier vide aussi.
- [ ] Zone de dépôt utilisable au clavier (focus visible, action équivalente par le bouton).
- [ ] À 360 px de large : pas de défilement horizontal de la **page** (le tableau défile dans son conteneur).
- [ ] Le bandeau de confidentialité est visible sur cet écran.
- [ ] Aucun `fetch`, aucun stockage de colis.

## Comment tester

1. Charge `01`, `02`, `03`, `05` puis colle le contenu de `06` : aperçu correct à chaque fois.
2. Essaie un `.pdf` et un fichier vide.
3. Redimensionne à 360 px (outils de développement, mode téléphone).

## Pour la revue

Séparation écran / logique (rien de métier dans le composant), accessibilité, textes dans `i18n/fr.ts`.

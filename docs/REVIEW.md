# REVIEW — comment on travaille ensemble

## Pour m’envoyer un ticket

1. Branche `ticket/Txx-nom` ; commits courts (`feat:`, `fix:`, `test:`, `docs:`).
2. Ouvre une PR, même si tu es seule. Description : **fait / pas fait / décisions prises / comment tester**.
3. Envoie-moi :
   - le diff (`git diff main...HEAD`) ou les fichiers modifiés ;
   - la sortie de `npm run lint && npm run typecheck && npm test` ;
   - la liste des critères d’acceptation cochés, avec un mot sur chacun ;
   - ce que tu as testé à la main (et sur quel appareil).
4. Taille idéale : moins de 400 lignes de diff hors tests. Au-delà, découpe.

## Ce que je regarde, dans cet ordre

1. **Bugs et cas limites** — en priorité les règles de calcul et le parsing.
2. **Critères d’acceptation**, un par un.
3. **Tests** : manquants, fragiles, trop liés à l’implémentation.
4. **Lisibilité** : noms, taille des fonctions, types (`any` interdit), duplication.
5. **Confidentialité** : tout ce qui touche au réseau, au stockage, aux logs.

Je ne commente pas le style cosmétique : c’est le travail de Prettier.

## Format de ma revue

**Verdict** (Approuvé / Modifications demandées) · **Bloquants** · **À corriger** · **Suggestions** · **Questions** · **Tableau des critères** (✔ / ✘ / ?) · **Tests à ajouter**.

- **Bloquant** : bug, ou critère d’acceptation non rempli.
- **À corriger** : à faire avant de fusionner, sans risque majeur.
- **Suggestion** : optionnel.

## Définition de « terminé »

- Tous les critères d’acceptation sont cochés.
- `lint`, `typecheck`, `test` et `build` sont verts, en local et en CI.
- Aucun `console.error` ni avertissement ; **aucune requête réseau** (onglet Réseau).
- Pas de `any` ni de `@ts-ignore` sans commentaire justificatif.
- La documentation est à jour si le comportement a changé.
- Pour un ticket d’interface : capture d’écran ou vidéo de 30 s en pièce jointe.

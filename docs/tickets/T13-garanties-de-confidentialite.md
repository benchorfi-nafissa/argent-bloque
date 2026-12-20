# T13 — Garanties de confidentialité

- **Priorité :** Must · **Estimation :** 1,5 h · **Semaine :** 2 · **Dépend de :** T05
- **Branche suggérée :** `ticket/T13-confidentialite`

## Contexte

« Tes fichiers ne quittent pas ton téléphone » est l’argument principal du produit. Il doit être **vérifié par des tests**, et vérifiable par l’utilisateur lui-même.

## Travail à faire

- [ ] ESLint : `no-restricted-globals` pour `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` ; `no-restricted-properties` pour `navigator.sendBeacon`. Un message d’erreur explicite renvoie vers ce ticket.
- [ ] Politique CSP (balise `<meta http-equiv="Content-Security-Policy">` **et** fichier `public/_headers` pour les hébergeurs qui le gèrent) : `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'`. Applique-la au **build** (le serveur de développement a besoin de scripts en ligne pour le rechargement à chaud).
- [ ] Test sur `dist/` : échoue si une URL `http://` ou `https://` apparaît dans le build, **sauf liste d’exceptions commentée** (les messages d’erreur de React et les espaces de noms SVG contiennent des URLs de documentation qui ne déclenchent aucune requête).
- [ ] Test : après un import complet, `localStorage` et `sessionStorage` ne contiennent aucune clé de colis (seulement les réglages).
- [ ] Page « Confidentialité » (courte, en français) : ce qui est lu, ce qui n’est pas conservé, et **comment vérifier** (onglet Réseau vide, mode avion).
- [ ] Vérifier qu’il n’y a ni police externe, ni script externe, ni `console.log` de données.

## Critères d’acceptation

- [ ] Ajouter un `fetch('/x')` dans le code fait échouer `npm run lint` (essaie, puis annule).
- [ ] `npm run build` + test de `dist/` : vert, avec une liste d’exceptions courte et commentée.
- [ ] Onglet Réseau : **aucune requête** après le chargement de la page, pendant un import complet.
- [ ] Mode avion (réseau coupé après le premier chargement) : l’import, le résumé et le rapport fonctionnent.
- [ ] La page « Confidentialité » est accessible depuis le bandeau.

## Comment tester

Ouvre les outils de développement → Réseau, vide la liste, importe `01`, `02`, `03` : rien de nouveau n’apparaît. Coupe le Wi-Fi et recommence.

## Pour la revue

Exhaustivité des API réseau interdites, liste d’exceptions, texte de la page (honnête et vérifiable, sans promesse qu’on ne peut pas tester).

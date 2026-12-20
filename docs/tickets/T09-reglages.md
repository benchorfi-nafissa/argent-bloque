# T09 — Réglages et date du jour

- **Priorité :** Must · **Estimation :** 1 h · **Semaine :** 2 · **Dépend de :** T01, T03
- **Branche suggérée :** `ticket/T09-reglages`

## Contexte

Le calcul dépend de 4 réglages et de la date du jour. Les réglages sont, avec les profils de T17, les seules données autorisées dans `localStorage`.

## Travail à faire

- [ ] `features/settings/SettingsPanel.tsx` : délai normal (entier 0–60), frais déduits (oui / non), frais de retour (% de 0 à 200), tolérance (DA ≥ 0). Un texte d’aide sous chaque champ ; bouton « Valeurs par défaut ».
- [ ] Persistance dans `localStorage` sous la clé `argent-bloque:settings:v1`. Lecture **défensive** : JSON invalide ou valeurs hors limites → valeurs par défaut, sans planter.
- [ ] Paramètre d’URL `?today=AAAA-MM-JJ` : lu au démarrage et validé (format **et** date réelle). Badge « Date simulée : jj/mm/aaaa » visible quand il est actif. Sinon : date locale du navigateur au format `AAAA-MM-JJ` (c’est la couche `app/` qui lit l’horloge, pas le domaine).
- [ ] Action `SET_SETTINGS` ; le résumé se recalcule **sans ré-import**.

## Critères d’acceptation

- [ ] Les réglages survivent à un rechargement ; un `localStorage` corrompu ne casse pas l’application (test).
- [ ] `?today=2026-12-15` est pris en compte ; `?today=31/12/2026` et `?today=2026-02-30` sont ignorés.
- [ ] Après un import complet, **seule** la clé des réglages existe dans `localStorage` (test) : aucun colis écrit.
- [ ] Les valeurs hors limites sont refusées avec un message.

## Comment tester

Change le délai à 14 jours avec `01`, `02`, `03` importés : les colis en retard diminuent immédiatement. Recharge la page : le réglage est conservé. Ajoute `?today=2026-12-15` à l’URL.

## Pour la revue

Lecture défensive du stockage, validation de l’URL, absence de données de colis dans le stockage.

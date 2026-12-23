# ARCHITECTURE — Argent bloqué, v0

## 1. Principes

1. **Le domaine est pur.** Toute la logique métier (parsing, normalisation, calcul) vit dans `src/domain/`, en TypeScript pur : pas de React, pas d’API navigateur, pas d’horloge cachée. Elle se teste avec des fichiers JSON, sans interface.
2. **Les données traversent un pipeline d’étapes typées** : fichier → `RawTable` → `ColumnMapping` + `StatusMapping` → `Parcel[]` → `DerivedParcel[]` → `Summary`. Chaque étape a ses fichiers de référence dans `test-data/`.
3. **Rien ne sort, rien ne reste.** Aucun appel réseau, aucune persistance des colis (ADR-001, ADR-002). La confidentialité est une propriété **vérifiée par des tests**, pas une promesse.
4. **L’interface est mince.** Les écrans appellent le domaine, affichent, envoient des actions. Aucune règle métier dans un composant.
5. **Mobile d’abord**, français d’abord, accessibilité de base.

## 2. Pile technique et décisions

| # | Décision | Pourquoi | Écarté |
|---|---|---|---|
| ADR-001 | 100 % côté client, aucune requête réseau applicative | Argument produit (confiance), contrainte C1 | Serveur d’import |
| ADR-002 | Aucune persistance des colis. `localStorage` seulement pour les réglages (T09) et les profils d’association (T17) | C2 : onglet fermé = données effacées | IndexedDB, compte |
| ADR-003 | Dates en chaîne `AAAA-MM-JJ`, **jour d’abord** (`jj/mm`), sans fuseau ; horloge injectée (`today`) | Pas de décalage de fuseau, pas de résultat dépendant du navigateur | `Date`, dayjs |
| ADR-004 | CSV : PapaParse (`5.7.2`, licence MIT, 0 dépendance). XLSX : à trancher en T16 (écris l’ADR) | PapaParse gère guillemets, séparateurs, gros fichiers | Parseur maison |
| ADR-005 | Marge et coût d’achat hors périmètre v0 | Absents des exports livreurs | Fichier produits (v1) |
| ADR-006 | État : `useReducer` + Context | Besoin simple, zéro dépendance | Redux, Zustand |
| ADR-007 | Pas de kit UI ; CSS Modules ; 360 px d’abord | Bundle léger, contrôle total | Tailwind (possible, sans CDN) |
| ADR-008 | Sommes d’argent arrondies à 2 décimales après chaque addition (ou calcul en centimes) | Éviter `0.1 + 0.2` | Flottants bruts |

**Pile :** React + Vite + TypeScript strict · Vitest + Testing Library · ESLint + Prettier · GitHub Actions. Dépendances de production visées : `react`, `react-dom`, `papaparse` (+ une lib XLSX en T16).

## 3. Structure des dossiers

```
argent-bloque/
├─ docs/                  SPEC.md, ARCHITECTURE.md, PLANNING.md, REVIEW.md, tickets/
├─ test-data/             fichiers fictifs + mappings/ + normalized/ + expected/
├─ public/
├─ src/
│  ├─ main.tsx · App.tsx
│  ├─ app/                état (reducer, Context), étapes, sélecteurs
│  ├─ domain/             TypeScript pur — aucun import de React ni d’API navigateur
│  │  ├─ types.ts
│  │  ├─ parse/           amount.ts, date.ts
│  │  ├─ normalize/       normalizeRows.ts
│  │  └─ compute/         deriveParcel.ts, summarize.ts
│  ├─ import/             lecture de fichiers (File → texte), CSV, collage, XLSX
│  ├─ mapping/            suggestions colonnes et statuts, synonymes, profils
│  ├─ report/             texte, CSV, composant d’impression
│  ├─ features/           écrans : import, columns, statuses, summary, report, settings
│  ├─ ui/                 composants génériques (Button, Card, Table…)
│  ├─ i18n/fr.ts          toutes les chaînes affichées
│  └─ test/               utilitaires de test, chargeur de fixtures
├─ eslint.config.js · vite.config.ts · tsconfig*.json · package.json
└─ .github/workflows/ci.yml
```

**Règle de dépendance :** `features → app → (import | mapping | report) → domain`. Jamais l’inverse. `domain/` n’importe rien d’autre que lui-même (règle ESLint `no-restricted-imports`, T03).

## 4. Flux de données

```
Fichier CSV / texte collé
   │  import/readFile · parseCsv · parsePaste · detectHeaderRow
   ▼
RawTable { headers, rows, sourceName }        ──► aperçu (ImportScreen)
   │  mapping/suggestColumns  +  ColumnMappingScreen
   ▼
ColumnMapping
   │  mapping/suggestStatuses +  StatusMappingScreen
   ▼
StatusMapping
   │  domain/normalizeRows(raw, columns, statuses, courier)
   │  ⚠ la table brute est supprimée ici (C4)
   ▼
Parcel[] + RowIssue[]      (un Dataset par fichier)
   │  fusion des datasets + déduplication (T11)
   ▼
Parcel[] (tous les livreurs)
   │  domain/deriveParcel(settings, today)  →  domain/summarize
   ▼
DerivedParcel[] + Summary
   │  report/toText · PrintReport · toCsv
   ▼
Texte WhatsApp · Impression / PDF · CSV
```

## 5. Contrats de types

Les **noms sont figés** (les fichiers de `test-data/` les utilisent) ; l’implémentation est à toi. Dans les JSON, `null` = absent.

```ts
// src/domain/types.ts
export type CanonicalStatus = 'delivered' | 'returned' | 'in_progress' | 'ignored';

export interface RawTable {
  headers: string[];
  rows: string[][];            // sans préambule, sans en-tête, sans lignes vides
  sourceName: string;          // nom du fichier ou « collage »
}

export interface ColumnMapping { // index de colonne dans `headers`
  trackingId: number;          // obligatoire
  status: number;              // obligatoire
  codAmount: number;           // obligatoire
  deliveryFee?: number;
  deliveredAt?: number;
  payoutDate?: number;
  payoutAmount?: number;
}

export type StatusMapping = Record<string, CanonicalStatus>; // clé = valeur brute : trim + minuscules + espaces réduits

export interface Parcel {      // après normalisation
  courier: string;
  trackingId: string;
  status: Exclude<CanonicalStatus, 'ignored'>;
  codAmount?: number;
  deliveryFee?: number;
  deliveredAt?: string;        // 'AAAA-MM-JJ'
  payoutDate?: string;
  payoutAmount?: number;
}

export type RowIssueCode = 'MISSING_TRACKING' | 'DUPLICATE' | 'UNPARSEABLE_VALUE';
export interface RowIssue { code: RowIssueCode; rowNumber: number; field?: keyof ColumnMapping }
export interface NormalizeResult { parcels: Parcel[]; issues: RowIssue[]; ignoredCount: number }

export type DerivedAnomalyCode =
  | 'MISSING_COD' | 'MISSING_DELIVERY_DATE' | 'MISSING_PAYOUT_AMOUNT' | 'PAYOUT_BEFORE_DELIVERY' | 'FUTURE_DATE';
export type PayoutState =
  | 'not_applicable' | 'waiting' | 'late' | 'unknown_date' | 'received' | 'short_paid' | 'received_unknown_amount';

export interface Settings { normalDelayDays: number; feesDeducted: boolean; returnFeePct: number; toleranceDa: number }

export interface DerivedParcel extends Parcel {
  expectedAmount: number;
  payoutState: PayoutState;
  daysWaiting?: number;
  payoutDelayDays?: number;
  gap?: number;                // montant reversé − montant attendu
  returnCost: number;
  anomalies: DerivedAnomalyCode[];
}

export interface SummaryBlock {
  delivered: number; returned: number; inProgress: number;
  expectedTotal: number; receivedTotal: number;
  blockedTotal: number; blockedCount: number; lateTotal: number; lateCount: number;
  waitingCount: number; unknownDateCount: number;
  shortPaidTotal: number; shortPaidCount: number;
  returnRate: number; returnCostTotal: number; avgPayoutDelayDays: number | null;
}
export interface Summary {
  global: SummaryBlock;
  byCourier: Record<string, SummaryBlock>;
  anomalies: Partial<Record<RowIssueCode | DerivedAnomalyCode, number>>;
}
```

**Signatures attendues** (exemples, pas du code à copier) :

```ts
normalizeRows(input: { raw: RawTable; columns: ColumnMapping; statuses: StatusMapping; courier: string }): NormalizeResult
deriveParcel(parcel: Parcel, settings: Settings, today: string): DerivedParcel
summarize(derived: DerivedParcel[], issues: RowIssue[]): Summary
```

## 6. État applicatif

```ts
export interface Dataset {
  id: string;
  courier: string;
  sourceName: string;
  stage: 'imported' | 'columns_mapped' | 'ready';
  raw?: RawTable;               // supprimé quand stage = 'ready' (C4)
  columnMapping?: ColumnMapping;
  parcels?: Parcel[];
  issues?: RowIssue[];
  ignoredCount?: number;
}
export interface AppState { settings: Settings; today: string; datasets: Dataset[] }
```

**Actions :** `ADD_DATASET` · `SET_COLUMN_MAPPING` · `FINALIZE_DATASET` (normalise puis supprime `raw`) · `REMOVE_DATASET` · `SET_SETTINGS` · `RESET_ALL`.
**Sélecteurs (mémoïsés) :** `selectParcels` (concatène les datasets `ready` et dédoublonne) · `selectDerived` · `selectSummary`.

## 7. Écrans et composants

| Écran | Composants principaux | Ticket |
|---|---|---|
| Fichiers | `DropZone`, `PasteBox`, `CourierPicker`, `RawPreviewTable`, `DatasetList` | T05, T11 |
| Colonnes | `FieldMappingRow`, `ParsePreview` | T06 |
| Statuts | `StatusMappingList` | T08 |
| Réglages | `SettingsPanel` | T09 |
| Résumé | `KpiCards`, `CourierTable`, `ParcelsTable` (filtres, recherche), `AnomaliesList` | T10 |
| Rapport | `PrintReport`, `CopyTextButton` | T12 |
| Transverse | `PrivacyBanner`, `Stepper`, `ErrorBoundary` | T05, T14 |

## 8. Stratégie de tests

- **Domaine (le plus gros volume)** : tests unitaires sur les fonctions pures, alimentés par `test-data/`. Couverture visée ≥ 90 % sur `domain/`.
- **Intégration** : fichier brut → colis normalisés → résumé, sur chaque fixture, avec les JSON de référence.
- **Composants** : Testing Library sur les écrans qui portent une règle (obligatoire du livreur, colonnes requises, statuts tous associés).
- **Manuel guidé** (dans les tickets) : onglet Réseau vide, mode avion, 360 px, impression.
- **E2E** (*Could*, T20) : un scénario Playwright complet.

## 9. Confidentialité par construction

- Règles ESLint interdisant `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon` (T13).
- En-tête `Content-Security-Policy` (meta + `_headers`) avec `connect-src 'none'` (T13).
- Test automatique : aucune URL externe dans `dist/`, aucun colis dans `localStorage` / `sessionStorage` (T13).
- Pas de `console.log` de données ; pas de service de logs, pas d’analytics.
- Les colonnes personnelles ne sont jamais proposées à l’association ; la table brute disparaît dès la normalisation.

## 10. Conventions

- **Git :** branche `ticket/Txx-nom` ; commits courts au format `feat:`, `fix:`, `test:`, `docs:`, `chore:` ; une PR par ticket (voir `REVIEW.md`).
- **TypeScript :** `strict`, pas de `any`, pas de `!` sans commentaire. Identifiants en anglais, textes affichés en français dans `i18n/fr.ts`.
- **Formats d’affichage :** `Intl.NumberFormat('fr-FR')` pour les nombres (« 21 550 DA »), dates `jj/mm/aaaa`.
- **Tests :** fichiers `*.test.ts(x)` à côté du code ; noms de tests en français, orientés comportement.

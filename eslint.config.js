import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

const NETWORK_RESTRICTION_MSG =
  'Requête réseau interdite (C1 / T13) : aucune donnée ne doit quitter le navigateur.';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: NETWORK_RESTRICTION_MSG },
        { name: 'XMLHttpRequest', message: NETWORK_RESTRICTION_MSG },
        { name: 'WebSocket', message: NETWORK_RESTRICTION_MSG },
        { name: 'EventSource', message: NETWORK_RESTRICTION_MSG },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'navigator',
          property: 'sendBeacon',
          message: NETWORK_RESTRICTION_MSG,
        },
      ],
    },
  },
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              message: 'Le domaine ne doit pas dépendre de React.',
            },
          ],
          patterns: [
            '**/import/**',
            '**/mapping/**',
            '**/report/**',
            '**/features/**',
            '**/app/**',
          ],
        },
      ],
    },
  },
]);

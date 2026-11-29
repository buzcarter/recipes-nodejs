import globals from 'globals';
import stylistic from '@stylistic/eslint-plugin';
import { coreRules, stylisticRules } from './.eslint/airbnbBaseRules.js';

/** @type {import('eslint').Linter.Config[]} */
export default [
  {
    ignores: [
      'coverage/',
      'dist/',
      'output/',
      '**/*.bundle.js',
      '**/*.bundle.js.map',
    ],
  },
  {
    files: ['**/*.js', '**/*.cjs'],
    plugins: { '@stylistic': stylistic },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
    rules: {
      ...coreRules,
      ...stylisticRules,

      // this project's choices
      'default-case': 'off',
      'max-len': 'off',
      'no-param-reassign': 'off',
      'no-plusplus': 'off',
      'no-underscore-dangle': 'off',
      'no-use-before-define': 'off',
      '@stylistic/function-paren-newline': 'off',
      '@stylistic/object-curly-newline': ['error', {
        ImportDeclaration: {
          multiline: true,
          minProperties: 5,
        },
      }],
    },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: {
      sourceType: 'commonjs',
    },
  },
  {
    files: ['**/*.test.js'],
    languageOptions: {
      // `jest` itself is imported from '@jest/globals' (native ESM)
      globals: globals.jest,
    },
  },
];

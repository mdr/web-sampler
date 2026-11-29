import eslintReact from '@eslint-react/eslint-plugin'
import pluginJs from '@eslint/js'
import tsParser from '@typescript-eslint/parser'
import hooksPlugin from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const tsFilePatterns = ['src/**/*.ts', 'src/**/*.tsx']

const restrictToTsFiles = (config) => ({ files: tsFilePatterns, ...config })

const configs = [
  {
    plugins: {
      'react-refresh': reactRefresh,
    },
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: { modules: true },
        ecmaVersion: 'latest',
        project: './tsconfig.json',
      },
    },
  },
  {
    ignores: [
      'coverage',
      'dist',
      'playwright-report',
      'playwright/.cache',
      'report',
      'storybook-static',
      'tailwind.config.js',
    ],
  },
  // Suppress type-checking checks on files not covered by TSConfig:
  {
    files: [
      '**/*.js',
      '.storybook/**/*.ts',
      'playwright/**/*.ts',
      'vitest-setup.ts',
      'vite.config.ts',
      'playwright/index.tsx',
      'playwright-ct.config.ts',
    ],
    ...tseslint.configs.disableTypeChecked,
  },
  { languageOptions: { globals: globals.browser } },
  pluginJs.configs.recommended,
  ...tseslint.configs.stylisticTypeChecked.map(restrictToTsFiles),
  ...tseslint.configs.strictTypeChecked.map(restrictToTsFiles),
  restrictToTsFiles(eslintReact.configs['recommended-type-checked']),
  {
    files: tsFilePatterns,
    rules: {
      '@typescript-eslint/no-confusing-void-expression': 'off',
      '@typescript-eslint/no-inferrable-types': 'off',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/unbound-method': 'off',
      // Hook rules come from eslint-plugin-react-hooks (the React team's, which also skips src/tests, where
      // `use` is Playwright's fixture callback); turn off @eslint-react's duplicates of them
      '@eslint-react/purity': 'off',
      '@eslint-react/rules-of-hooks': 'off',
      '@eslint-react/set-state-in-effect': 'off',
      '@eslint-react/set-state-in-render': 'off',
      '@eslint-react/use-memo': 'off',
      // Kept from eslint-plugin-react's recommended set, which @eslint-react's recommended preset leaves off
      '@eslint-react/dom-no-unknown-property': 'error',
      '@eslint-react/dom-no-unsafe-target-blank': 'error',
      '@eslint-react/no-duplicate-key': 'error',
      '@eslint-react/no-missing-component-display-name': 'error',
      'object-shorthand': ['error', 'always'],
      'react-refresh/only-export-components': 'warn',
      quotes: ['error', 'single', { avoidEscape: true }],
    },
  },
  {
    plugins: {
      'react-hooks': hooksPlugin,
    },
    rules: {
      ...hooksPlugin.configs.recommended.rules,
    },
    ignores: ['src/tests/**/*.ts'],
  },
]
export default configs

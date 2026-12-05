import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import ts from 'typescript-eslint';
import next from '@next/eslint-plugin-next';
import react from '@eslint-react/eslint-plugin';
import hooks from 'eslint-plugin-react-hooks';
import a11y from 'eslint-plugin-jsx-a11y-x';
import globals from 'globals';

// Explicit supported flat presets; avoid the legacy bundle's incompatible peer dependencies.
export default defineConfig([
  globalIgnores(['.next/**', 'out/**', 'coverage/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**']),
  { files: ['**/*.{js,mjs,cjs,ts,tsx}'], extends: [js.configs.recommended], languageOptions: { globals: globals.node } },
  { files: ['**/*.{ts,tsx}'], extends: [ts.configs.recommended] },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [next.configs['core-web-vitals'], react.configs['recommended-typescript'], hooks.configs.flat.recommended, a11y.configs.recommended],
    languageOptions: {
      parser: ts.parser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
      globals: { ...globals.browser, ...globals.node },
    },
  },
]);

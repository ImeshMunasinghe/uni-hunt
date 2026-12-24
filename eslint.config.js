import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['prototype', '**/dist', '**/generated']),
  js.configs.recommended,
  tseslint.configs.recommended,
  { files: ['apps/web/**'], extends: [reactHooks.configs.flat.recommended] },
]);

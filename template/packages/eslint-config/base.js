// The lint every package shares (DEC-41): JavaScript and TypeScript's recommended rules, turbo's
// check that every environment variable a task reads is declared, and Prettier owning the format.
import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import turboPlugin from 'eslint-plugin-turbo';
import tseslint from 'typescript-eslint';

export const turbo = { plugins: { turbo: turboPlugin }, rules: { 'turbo/no-undeclared-env-vars': 'warn' } };
export const ignores = { ignores: ['dist/**', '.next/**', 'storybook-static/**', 'coverage/**'] };

/** @type {import("eslint").Linter.Config[]} */
export const config = [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  turbo,
  eslintConfigPrettier,
  ignores,
];

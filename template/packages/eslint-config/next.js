// The lint of a Next app: eslint-config-next, which brings React, its hooks, jsx-a11y (the interface
// rules of the design stage) and typescript-eslint, then turbo's check and Prettier. Its React and
// jsx-a11y plugins predate ESLint 10: @eslint/compat adapts their rules.
import { fixupConfigRules } from '@eslint/compat';
import eslintConfigPrettier from 'eslint-config-prettier';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { ignores, turbo } from './base.js';

/** @type {import("eslint").Linter.Config[]} */
export const nextJsConfig = [
  ...fixupConfigRules([...nextVitals, ...nextTs]),
  turbo,
  eslintConfigPrettier,
  ignores,
];

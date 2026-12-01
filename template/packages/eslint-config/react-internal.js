// The lint of a React package the apps read (ui): React, its hooks and jsx-a11y, the same rules
// eslint-config-next gives the screens that use it, without Next, which a package does not install.
// eslint-plugin-react and jsx-a11y predate ESLint 10: @eslint/compat adapts their rules.
import { fixupConfigRules } from '@eslint/compat';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import pluginReact from 'eslint-plugin-react';
import pluginReactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import { config as baseConfig } from './base.js';

/** @type {import("eslint").Linter.Config[]} */
export const config = [
  ...baseConfig,
  ...fixupConfigRules([
    pluginReact.configs.flat.recommended,
    pluginReact.configs.flat['jsx-runtime'],
    jsxA11y.flatConfigs.recommended,
  ]),
  pluginReactHooks.configs.flat.recommended,
  { languageOptions: { globals: { ...globals.browser } }, settings: { react: { version: 'detect' } } },
];

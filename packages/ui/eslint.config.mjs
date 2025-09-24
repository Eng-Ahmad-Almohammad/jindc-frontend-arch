import { config } from '@jindc/eslint-config/react-internal';

/** @type {import("eslint").Linter.Config} */
export default [
  ...config,
  {
    ignores: ['coverage/**', 'jest.config.js', 'jest.setup.js', '.eslintrc.js'],
  },
];

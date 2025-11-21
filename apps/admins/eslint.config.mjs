import { nextJsConfig } from '../../packages/eslint-config/next.js';

const eslintConfig = [
  ...nextJsConfig,
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'next-env.d.ts',
      'jest.config.js',
      'jest.setup.js',
      'i18nConfig.js',
      'middleware.ts',
      'coverage/**',
      '**/__tests__/**',
      '**/*.test.ts',
      '**/*.test.tsx',
      '**/*.spec.ts',
      '**/*.spec.tsx',
    ],
  },
];

export default eslintConfig;

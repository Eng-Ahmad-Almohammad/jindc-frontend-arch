/** @type {import('jest').Config} */
module.exports = {
  displayName: 'jindc-admins',
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@jindc/ui/(.*)$': '<rootDir>/../../packages/ui/src/$1',
  },
  testMatch: [
    '<rootDir>/**/__tests__/**/*.{ts,tsx}',
    '<rootDir>/**/*.(test|spec).{ts,tsx}',
  ],
  collectCoverageFrom: [
    'app/**/*.{ts,tsx}',
    'components/**/*.{ts,tsx}',
    '!app/**/*.d.ts',
    '!app/**/*.stories.{ts,tsx}',
    '!app/**/layout.tsx',
    '!app/globals.css',
    '!app/i18n.ts',
    '!app/**/__tests__/**',
    '!components/**/__tests__/**',
    '!app/[locale]/test_folders/**',
    '!components/test_components/**',
  ],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 55,
      lines: 80,
      statements: 80,
    },
  },
  coverageReporters: ['text', 'lcov', 'html', 'json-summary'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react-jsx',
        },
      },
    ],
  },
  moduleDirectories: ['node_modules', '<rootDir>/src'],
  testPathIgnorePatterns: [
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
    '<rootDir>/app/[locale]/test_folders/*.tsx',
  ],
};

import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
  preset: 'jest-playwright-preset',
  testMatch: ['**/e2e/**/*.test.ts'],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  testEnvironment: 'node',
  setupFilesAfterEnv: ['./setup.ts'],
  testTimeout: 130000,
  reporters: [
    'default',
    ['jest-html-reporters', {
      publicPath: './reports',
      filename: 'e2e-report.html',
    }],
  ],
  globals: {
    'ts-jest': {
      tsconfig: './tsconfig.json',
    },
  },
}; 
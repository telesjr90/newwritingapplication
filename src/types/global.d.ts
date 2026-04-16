/// <reference types="react" />
/// <reference types="react-dom" />
/// <reference types="vite/client" />

declare module '*.css' {
  const classes: { [key: string]: string };
  export default classes;
}

declare module 'chart.js' {
    export interface ChartData {
        labels?: string[];
        datasets: Array<{
            label: string;
            data: number[];
            backgroundColor?: string | string[];
            borderColor?: string | string[];
            borderWidth?: number;
        }>;
    }
} 

import '@testing-library/jest-dom';
import { jest } from '@jest/globals';
import { within } from '@testing-library/dom';

declare global {
  const describe: typeof jest.describe;
  const it: typeof jest.it;
  const test: typeof jest.test;
  const expect: typeof jest.expect;
  const beforeAll: typeof jest.beforeAll;
  const afterAll: typeof jest.afterAll;
  const beforeEach: typeof jest.beforeEach;
  const afterEach: typeof jest.afterEach;
  var within: typeof within;
  
  namespace jest {
    interface Matchers<R> {
      toBeInTheDocument(): R;
      toHaveTextContent(text: string): R;
      toHaveClass(className: string): R;
      toBeVisible(): R;
      toHaveStyle(style: Record<string, any>): R;
      toBeValidBeliefSystem(): R;
      toHaveValidMetadata(): R;
    }
  }
}

export {}; 
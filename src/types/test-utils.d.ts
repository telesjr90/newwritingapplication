import '@testing-library/jest-dom';
import { RenderResult as RTLRenderResult } from '@testing-library/react';

declare global {
  namespace jest {
    interface Matchers<R> {
      toHaveStyle(style: Record<string, any>): R;
      toBeDisabled(): R;
      toBeChecked(): R;
      toHaveValue(value: any): R;
    }
  }
}

declare module '@testing-library/react' {
  export interface RenderResult extends RTLRenderResult {
    getByPlaceholderText(text: string | RegExp): HTMLElement;
    getAllByRole(role: string): HTMLElement[];
    getAllByLabelText(label: string | RegExp): HTMLElement[];
    getAllByTestId(testId: string): HTMLElement[];
  }
}

export interface MockMetrics {
  dailyWordCount: {
    target: number;
    current: number;
  };
  writingTime: {
    target: number;
    current: number;
  };
  weeklyGoals: {
    total: number;
    completed: number;
  };
}

export interface MockPerformanceMetrics {
  fps: number;
  memory: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
  timing: {
    fcp: number;
    lcp: number;
    fid: number;
    cls: number;
  };
}

export interface TestRenderOptions {
  route?: string;
  initialState?: Record<string, any>;
  mockServices?: Record<string, jest.Mock>;
}

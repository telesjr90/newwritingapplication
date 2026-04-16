import { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { render } from '../core/test-utils';
import { mockPerformanceAPI } from './browser-mocks';

export function renderWithProviders(ui: ReactNode) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

// Consolidated console mocking utilities
export const consoleMocks = {
  error: () => {
    const originalError = console.error;
    beforeAll(() => {
      console.error = vi.fn();
    });
    afterAll(() => {
      console.error = originalError;
    });
  },
  warn: () => {
    const originalWarn = console.warn;
    beforeAll(() => {
      console.warn = vi.fn();
    });
    afterAll(() => {
      console.warn = originalWarn;
    });
  },
};

// Deprecated - use consoleMocks.error() instead
export function mockUIConsoleError() {
  consoleMocks.error();
}

export function mockUIWindowFunctions() {
  beforeAll(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    Object.defineProperty(window, 'IntersectionObserver', {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      })),
    });

    Object.defineProperty(window, 'ResizeObserver', {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      })),
    });
  });
}

export function mockUIFetch() {
  beforeAll(() => {
    global.fetch = vi.fn();
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });
}

export { mockPerformanceAPI };

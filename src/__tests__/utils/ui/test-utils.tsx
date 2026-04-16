import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactElement } from 'react';
import { vi } from 'vitest';
import type {
  CustomRenderResult,
  TestWrapperProps,
  UITestOptions,
} from '../../types/testing';

// Custom render method that includes common wrappers and utilities
export function renderWithUI(
  ui: ReactElement,
  options: UITestOptions = {}
): CustomRenderResult {
  const {
    wrapper: Wrapper = ({ children }: TestWrapperProps) => <>{children}</>,
    mockBrowserApis = false,
    mockWindowFunctions = false,
    ...remainingOptions
  } = options;

  if (mockBrowserApis) {
    mockUIConsoleError();
    mockUIConsoleWarn();
  }

  if (mockWindowFunctions) {
    mockUIWindowFunctions();
  }

  const user = userEvent.setup();

  return {
    user,
    ...render(ui, { wrapper: Wrapper, ...remainingOptions }),
  };
}

// Re-export everything with explicit naming
export { render as renderBase };
export { userEvent };

// Common test utilities with explicit naming
export const waitForUIResponse = async (ms = 0) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

export const mockUIConsoleError = () => {
  const originalError = console.error;
  beforeAll(() => {
    console.error = vi.fn();
  });
  afterAll(() => {
    console.error = originalError;
  });
};

export const mockUIConsoleWarn = () => {
  const originalWarn = console.warn;
  beforeAll(() => {
    console.warn = vi.fn();
  });
  afterAll(() => {
    console.warn = originalWarn;
  });
};

export const mockUIWindowFunctions = () => {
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
};

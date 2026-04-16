import type { RenderOptions } from '@testing-library/react';
import { render as rtlRender } from '@testing-library/react';
import type { ReactElement } from 'react';
import { vi, type MockedFunction } from 'vitest';

// ============================================================================
// Core Test Utilities
// ============================================================================

/**
 * Custom render function that includes common providers and utilities
 */
export function render(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return rtlRender(ui, { ...options });
}

/**
 * Creates a mock function with TypeScript support
 */
export function createMockFn<T extends (...args: any[]) => any>() {
  return vi.fn() as unknown as MockedFunction<T>;
}

/**
 * Waits for all pending promises to resolve
 */
export const waitForPromises = () =>
  new Promise(resolve => setImmediate(resolve));

/**
 * Waits for the next tick in the event loop
 */
export const waitForNextTick = () =>
  new Promise(resolve => setTimeout(resolve, 0));

/**
 * Simulates a delay in tests
 */
export const delay = (ms: number) =>
  new Promise(resolve => setTimeout(resolve, ms));

// ============================================================================
// Mock Response Utilities
// ============================================================================

/**
 * Creates a mock response object
 */
export function createMockResponse<T>(data: T, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
    text: async () => JSON.stringify(data),
    headers: new Headers(),
    statusText: status === 200 ? 'OK' : 'Error',
    type: 'basic',
    url: 'http://localhost',
    redirected: false,
    body: null,
    bodyUsed: false,
    clone: () => createMockResponse(data, status),
    arrayBuffer: async () => new ArrayBuffer(0),
    blob: async () => new Blob(),
    formData: async () => new FormData(),
  };
}

/**
 * Creates a mock error response
 */
export function createMockErrorResponse(
  status = 500,
  message = 'Internal Server Error'
): Response {
  return createMockResponse({ error: message }, status);
}

/**
 * Creates JSON headers for responses
 */
export const createJsonHeaders = () => ({
  'Content-Type': 'application/json',
});

/**
 * Handles a mock request and extracts its body
 */
export const handleRequest = async (request: Request) => {
  const text = await request.text();
  const body = JSON.parse(text);
  return { body };
};

// ============================================================================
// Event Mocking Utilities
// ============================================================================

/**
 * Creates a mock event object
 */
export function createMockEvent(
  type = 'click',
  overrides = {}
): Partial<Event> {
  return {
    type,
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
    ...overrides,
  };
}

/**
 * Creates a mock keyboard event
 */
export function createMockKeyboardEvent(
  key: string,
  overrides = {}
): Partial<KeyboardEvent> {
  return {
    ...createMockEvent('keydown'),
    key,
    ...overrides,
  };
}

/**
 * Creates a mock D3 event
 */
export function createMockD3Event(type: string, data: any) {
  return {
    ...createMockEvent(type),
    ...data,
  };
}

// ============================================================================
// Browser API Mocking
// ============================================================================

/**
 * Mocks the console.error function for tests
 */
export const mockConsoleError = () => {
  const originalError = console.error;
  beforeAll(() => {
    console.error = vi.fn();
  });
  afterAll(() => {
    console.error = originalError;
  });
};

/**
 * Mocks the window.matchMedia API
 */
export const mockMatchMedia = () => {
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
};

/**
 * Mocks the Performance API
 */
export const mockPerformanceAPI = () => {
  const originalPerformance = global.performance;
  beforeAll(() => {
    global.performance = {
      ...originalPerformance,
      mark: vi.fn(),
      measure: vi.fn(),
      getEntriesByName: vi.fn(),
      clearMarks: vi.fn(),
      clearMeasures: vi.fn(),
      memory: {
        jsHeapSizeLimit: 2000000000,
        totalJSHeapSize: 1000000000,
        usedJSHeapSize: 500000000,
      },
    } as unknown as Performance;
  });
  afterAll(() => {
    global.performance = originalPerformance;
  });
};

// ============================================================================
// Component Testing Utilities
// ============================================================================

/**
 * Type-safe mock component props
 */
export function mockComponentProps<T extends object>(
  overrides?: Partial<T>
): T & { [K in keyof T]: T[K] } {
  return {
    ...overrides,
  } as T & { [K in keyof T]: T[K] };
}

/**
 * Creates a test ID for components
 */
export const createTestId = (component: string, element: string) =>
  `${component}-${element}`;

// Export all error response creators
export {
  mockAuthError,
  mockForbiddenError,
  mockNetworkError,
  mockNotFoundError,
  mockServerError,
  mockServiceUnavailableError,
  mockTimeoutResponse,
  mockValidationError,
} from './errorResponses';

import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';
import { server } from '../src/__mocks__/server';
import { mockStorage } from '../src/__mocks__/storage';
import { mockWebSocket } from '../src/__mocks__/websocket';

// Extend Jest matchers
expect.extend({
  toBeValidBeliefSystem(received) {
    const pass =
      received && typeof received === 'object' && 'beliefs' in received;
    return {
      message: () => `expected ${received} to be a valid belief system`,
      pass,
    };
  },
  toHaveValidMetadata(received) {
    const pass =
      received && typeof received === 'object' && 'metadata' in received;
    return {
      message: () => `expected ${received} to have valid metadata`,
      pass,
    };
  },
});

// Setup MSW
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Mock WebSocket
global.WebSocket = mockWebSocket;

// Mock Storage
Object.defineProperty(window, 'localStorage', { value: mockStorage() });
Object.defineProperty(window, 'sessionStorage', { value: mockStorage() });

// Mock TextEncoder/TextDecoder
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as any;

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock IntersectionObserver
class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin: string = '0px';
  readonly thresholds: ReadonlyArray<number> = [0];

  constructor(
    private callback: IntersectionObserverCallback,
    private options: IntersectionObserverInit = {}
  ) {
    if (options.root) this.root = options.root;
    if (options.rootMargin) this.rootMargin = options.rootMargin;
    if (options.threshold) {
      this.thresholds = Array.isArray(options.threshold)
        ? options.threshold
        : [options.threshold];
    }
  }

  observe(target: Element): void {
    if (process.env.DEBUG === 'true') {
      console.debug('IntersectionObserver.observe:', target);
    }
    // Simulate an intersection
    setTimeout(() => {
      this.callback(
        [
          {
            boundingClientRect: target.getBoundingClientRect(),
            intersectionRatio: 1,
            intersectionRect: target.getBoundingClientRect(),
            isIntersecting: true,
            rootBounds: null,
            target,
            time: Date.now(),
          },
        ],
        this
      );
    }, 0);
  }

  unobserve(target: Element): void {
    if (process.env.DEBUG === 'true') {
      console.debug('IntersectionObserver.unobserve:', target);
    }
  }

  disconnect(): void {
    if (process.env.DEBUG === 'true') {
      console.debug('IntersectionObserver.disconnect');
    }
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

global.IntersectionObserver = MockIntersectionObserver;

// Debug logging for mock implementations
const originalConsoleDebug = console.debug;
console.debug = (...args) => {
  if (process.env.DEBUG === 'true') {
    originalConsoleDebug(...args);
  }
};

// Silence console errors during tests unless explicitly enabled
const originalConsoleError = console.error;
console.error = (...args) => {
  if (process.env.DEBUG === 'true') {
    originalConsoleError(...args);
  }
};

// Add custom test environment properties
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

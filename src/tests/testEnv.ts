import '@testing-library/jest-dom';
import { configure } from '@testing-library/dom';
import { within } from '@testing-library/dom';
import { vi } from 'vitest';

// Configure testing library
configure({
  testIdAttribute: 'data-testid',
  asyncUtilTimeout: 2000,
  computedStyleSupportsPseudoElements: true,
  defaultHidden: true
});

// Add custom matchers
expect.extend({
  toBeValidBeliefSystem(received) {
    const pass = received &&
      typeof received === 'object' &&
      'hierarchy' in received &&
      'networks' in received &&
      'conflicts' in received;
    
    return {
      pass,
      message: () => `expected ${received} to be a valid belief system`
    };
  },
  toHaveValidMetadata(received) {
    const pass = received &&
      typeof received === 'object' &&
      'confidence' in received &&
      'analysisTime' in received;
    
    return {
      pass,
      message: () => `expected ${received} to have valid metadata`
    };
  }
});

// Add global test utilities
global.within = within;

// Mock window APIs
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

// Mock IntersectionObserver
class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver
});

// Mock ResizeObserver
class MockResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: MockResizeObserver
});

// Mock Chart.js
vi.mock('chart.js', () => ({
  Chart: {
    register: vi.fn(),
  },
  ArcElement: vi.fn(),
  LineElement: vi.fn(),
  BarElement: vi.fn(),
  PointElement: vi.fn(),
  CategoryScale: vi.fn(),
  LinearScale: vi.fn(),
  Title: vi.fn(),
  Tooltip: vi.fn(),
  Legend: vi.fn(),
})); 
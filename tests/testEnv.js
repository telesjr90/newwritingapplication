import { configure, within } from '../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import '@testing-library/jest-dom';
import { vi } from 'vitest';
;
;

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
class IntersectionObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    constructor() {}
}

Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    configurable: true,
    value: IntersectionObserver,
});

// Mock ResizeObserver
class ResizeObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    constructor() {}
}

Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    configurable: true,
    value: ResizeObserver,
});

// Mock performance.memory
Object.defineProperty(performance, 'memory', {
    value: {
        usedJSHeapSize: 0,
        totalJSHeapSize: 0,
        jsHeapSizeLimit: 0
    },
    configurable: true,
    enumerable: true,
    writable: true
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

import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock IntersectionObserver
class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin: string = '';
  readonly thresholds: ReadonlyArray<number> = [];

  constructor() {
    this.observe = this.observe.bind(this);
    this.unobserve = this.unobserve.bind(this);
    this.disconnect = this.disconnect.bind(this);
  }

  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

window.IntersectionObserver = MockIntersectionObserver;

// Mock ResizeObserver
class MockResizeObserver implements ResizeObserver {
  constructor() {
    this.observe = this.observe.bind(this);
    this.unobserve = this.unobserve.bind(this);
    this.disconnect = this.disconnect.bind(this);
  }

  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

window.ResizeObserver = MockResizeObserver;

// Mock PerformanceObserver
class MockPerformanceObserver implements PerformanceObserver {
  constructor() {
    this.observe = this.observe.bind(this);
    this.disconnect = this.disconnect.bind(this);
  }

  observe(): void {}
  disconnect(): void {}
  takeRecords(): PerformanceEntryList {
    return [];
  }
}

window.PerformanceObserver = MockPerformanceObserver as any;

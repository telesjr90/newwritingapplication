import { vi } from 'vitest';

// Mock window APIs
export const mockMatchMedia = (): void => {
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

// Mock IntersectionObserver
export class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin = '0px';
  readonly thresholds: ReadonlyArray<number> = [0];

  constructor(
    private callback: IntersectionObserverCallback,
    private options?: IntersectionObserverInit
  ) {}

  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn().mockReturnValue([]);
}

// Mock ResizeObserver
export class MockResizeObserver implements ResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

// Mock SVG elements
export const mockSVGElements = (): void => {
  const createElementNSOrig = document.createElementNS;
  document.createElementNS = function (
    namespaceURI: string,
    qualifiedName: string
  ): Element | SVGElement {
    if (namespaceURI === 'http://www.w3.org/2000/svg') {
      const element = createElementNSOrig.call(
        document,
        namespaceURI,
        qualifiedName
      ) as SVGElement;

      Object.defineProperties(element, {
        getBBox: {
          value: (): DOMRect => ({
            x: 0,
            y: 0,
            width: 0,
            height: 0,
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            toJSON() {
              return this;
            },
          }),
          configurable: true,
        },
        getComputedTextLength: {
          value: (): number => 0,
          configurable: true,
        },
      });

      return element;
    }
    return createElementNSOrig.call(document, namespaceURI, qualifiedName);
  } as typeof document.createElementNS;
};

// Mock Chart.js
export const mockChartJS = (): void => {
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
};

// Mock Performance API
export const mockPerformanceAPI = (): void => {
  const originalPerformance = global.performance;
  Object.defineProperty(window, 'performance', {
    writable: true,
    value: {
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
    },
  });
};

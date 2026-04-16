export interface MockIntersectionObserverEntry {
  boundingClientRect: DOMRectReadOnly;
  intersectionRatio: number;
  intersectionRect: DOMRectReadOnly;
  isIntersecting: boolean;
  rootBounds: DOMRectReadOnly | null;
  target: Element;
  time: number;
}

export interface MockIntersectionObserverInit {
  root?: Element | Document | null;
  rootMargin?: string;
  threshold?: number | number[];
}

type IntersectionObserverCallback = (
  entries: MockIntersectionObserverEntry[],
  observer: MockIntersectionObserver
) => void;

export class MockIntersectionObserver implements IntersectionObserver {
  private callback: IntersectionObserverCallback;
  private elements: Set<Element>;
  private options: MockIntersectionObserverInit;

  readonly root: Element | Document | null;
  readonly rootMargin: string;
  readonly thresholds: ReadonlyArray<number>;

  constructor(
    callback: IntersectionObserverCallback,
    options: MockIntersectionObserverInit = {}
  ) {
    this.callback = callback;
    this.elements = new Set();

    // Validate and store options
    this.options = this.validateOptions(options);
    this.root = this.options.root || null;
    this.rootMargin = this.options.rootMargin || '0px';
    this.thresholds = this.parseThresholds(this.options.threshold);
  }

  private validateOptions(
    options: MockIntersectionObserverInit
  ): MockIntersectionObserverInit {
    const validatedOptions: MockIntersectionObserverInit = {};

    // Validate root
    if (options.root) {
      if (
        !(options.root instanceof Element) &&
        !(options.root instanceof Document)
      ) {
        throw new TypeError('root must be an Element or Document');
      }
      validatedOptions.root = options.root;
    }

    // Validate rootMargin
    if (options.rootMargin) {
      if (
        !/^-?\d+(?:px|%)(?:\s+-?\d+(?:px|%)){0,3}$/.test(options.rootMargin)
      ) {
        throw new TypeError(
          'rootMargin must be specified in pixels or percent'
        );
      }
      validatedOptions.rootMargin = options.rootMargin;
    }

    // Validate threshold
    if (options.threshold !== undefined) {
      const thresholds = Array.isArray(options.threshold)
        ? options.threshold
        : [options.threshold];

      if (thresholds.some(t => t < 0 || t > 1)) {
        throw new TypeError('threshold values must be between 0 and 1');
      }
      validatedOptions.threshold = thresholds;
    }

    return validatedOptions;
  }

  private parseThresholds(threshold: number | number[] | undefined): number[] {
    if (threshold === undefined) return [0];
    const thresholds = Array.isArray(threshold) ? threshold : [threshold];
    return thresholds.sort((a, b) => a - b);
  }

  observe(target: Element): void {
    if (!(target instanceof Element)) {
      throw new TypeError('target must be an Element');
    }
    this.elements.add(target);

    // Simulate an intersection
    requestAnimationFrame(() => {
      const entry = this.createEntry(target, true);
      this.callback([entry], this);
    });
  }

  unobserve(target: Element): void {
    this.elements.delete(target);
  }

  disconnect(): void {
    this.elements.clear();
  }

  takeRecords(): MockIntersectionObserverEntry[] {
    return Array.from(this.elements).map(target =>
      this.createEntry(target, false)
    );
  }

  private createEntry(
    target: Element,
    isIntersecting: boolean
  ): MockIntersectionObserverEntry {
    const boundingClientRect = target.getBoundingClientRect();
    const rootBounds = this.root ? this.root.getBoundingClientRect() : null;

    return {
      boundingClientRect,
      intersectionRatio: isIntersecting ? 1 : 0,
      intersectionRect: isIntersecting
        ? boundingClientRect
        : new DOMRectReadOnly(),
      isIntersecting,
      rootBounds,
      target,
      time: performance.now(),
    };
  }
}

// Export the mock
export default MockIntersectionObserver;

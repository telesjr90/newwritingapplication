import { vi } from 'vitest';

export const mockResizeObserver = (): void => {
    global.ResizeObserver = class ResizeObserver {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
    };
};

export const mockIntersectionObserver = (): void => {
    global.IntersectionObserver = class IntersectionObserver {
        readonly root: Element | null = null;
        readonly rootMargin = '0px';
        readonly thresholds: ReadonlyArray<number> = [0];

        constructor(
            callback: IntersectionObserverCallback,
            options?: IntersectionObserverInit
        ) {
            // Constructor implementation
        }

        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
        takeRecords = vi.fn().mockReturnValue([]);
    };
}; 
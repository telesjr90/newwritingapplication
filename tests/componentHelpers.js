"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockIntersectionObserver = exports.mockResizeObserver = void 0;
const mockResizeObserver = () => {
    global.ResizeObserver = class ResizeObserver {
        observe() { }
        unobserve() { }
        disconnect() { }
    };
};
exports.mockResizeObserver = mockResizeObserver;
const mockIntersectionObserver = () => {
    global.IntersectionObserver = class IntersectionObserver {
        constructor(callback, options) {
            this.root = null;
            this.rootMargin = '0px';
            this.thresholds = [0];
            // Constructor implementation
        }
        observe() { }
        unobserve() { }
        disconnect() { }
        takeRecords() {
            return [];
        }
    };
};
exports.mockIntersectionObserver = mockIntersectionObserver;

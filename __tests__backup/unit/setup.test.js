import { render, screen } from '../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect } from 'vitest';
;

describe('Test Setup', () => {
    it('has access to testing-library matchers', () => {
        render(<div data-testid="test">Test</div>);
        expect(screen.getByTestId('test')).toBeInTheDocument();
    });

    it('has mocked IntersectionObserver', () => {
        expect(window.IntersectionObserver).toBeDefined();
        const observer = new IntersectionObserver(() => { });
        expect(observer.observe).toBeDefined();
    });

    it('has mocked ResizeObserver', () => {
        expect(window.ResizeObserver).toBeDefined();
        const observer = new ResizeObserver(() => { });
        expect(observer.observe).toBeDefined();
    });
});

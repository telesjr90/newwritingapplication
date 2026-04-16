import { render, screen } from '../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { ErrorBoundary } from '../../components/error/ErrorBoundary';
import { errorTracker } from '../../utils/errorTracking';

vi.mock('../../utils/errorTracking');

const ThrowError = ({ shouldThrow = false }) => {
    if (shouldThrow) {
        throw new Error('Test error');
    }
    return <div>Normal render</div>;
};

describe('ErrorBoundary', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders children when there is no error', () => {
        render(<ErrorBoundary>
            <ThrowError shouldThrow={false}/>
        </ErrorBoundary>);
        expect(screen.getByText('Normal render')).toBeInTheDocument();
    });

    it('renders fallback UI when there is an error', () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        render(<ErrorBoundary>
            <ThrowError shouldThrow={true}/>
        </ErrorBoundary>);
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
        expect(screen.getByText('Test error')).toBeInTheDocument();
        expect(errorTracker.trackError).toHaveBeenCalled();
        consoleError.mockRestore();
    });

    it('renders custom fallback when provided', () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        const CustomFallback = () => <div>Custom error UI</div>;
        render(<ErrorBoundary fallback={<CustomFallback />}>
            <ThrowError shouldThrow={true}/>
        </ErrorBoundary>);
        expect(screen.getByText('Custom error UI')).toBeInTheDocument();
        consoleError.mockRestore();
    });
});

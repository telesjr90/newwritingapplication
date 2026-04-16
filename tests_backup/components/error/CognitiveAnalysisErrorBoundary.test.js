import { fireEvent, render, screen } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { CognitiveAnalysisErrorBoundary } from '../../../components/error/CognitiveAnalysisErrorBoundary';
import { CognitiveAnalysisError } from '../../../types/errors';
import { monitoring } from '../../../services/monitoring';

vi.mock('../../../services/monitoring');

const ThrowError = ({ error }) => {
    throw error;
};

describe('CognitiveAnalysisErrorBoundary', () => {
    const mockReset = vi.fn();
    const consoleError = console.error;

    beforeAll(() => {
        console.error = vi.fn();
    });

    afterAll(() => {
        console.error = consoleError;
    });

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders children when no error occurs', () => {
        render(<CognitiveAnalysisErrorBoundary onReset={mockReset}>
            <div>Test Content</div>
        </CognitiveAnalysisErrorBoundary>);
        expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('displays error message and allows retry for cognitive analysis errors', () => {
        const error = new CognitiveAnalysisError('Test Error', {
            severity: 'medium',
            recoverable: true
        });

        render(<CognitiveAnalysisErrorBoundary onReset={mockReset}>
            <ThrowError error={error}/>
        </CognitiveAnalysisErrorBoundary>);

        expect(screen.getByText('Test Error')).toBeInTheDocument();
        const retryButton = screen.getByRole('button', { name: /try again/i });
        fireEvent.click(retryButton);

        expect(mockReset).toHaveBeenCalled();
        expect(monitoring.logError).toHaveBeenCalledWith('cognitive_analysis_error', expect.any(Object));
    });

    it('shows feedback form after max retries', () => {
        const error = new CognitiveAnalysisError('Test Error', {
            severity: 'high',
            recoverable: false
        });

        const { rerender } = render(<CognitiveAnalysisErrorBoundary onReset={mockReset}>
            <ThrowError error={error}/>
        </CognitiveAnalysisErrorBoundary>);

        // Simulate max retries
        for (let i = 0; i < 3; i++) {
            const retryButton = screen.getByRole('button', { name: /try again/i });
            fireEvent.click(retryButton);
            rerender(<CognitiveAnalysisErrorBoundary onReset={mockReset}>
                <ThrowError error={error}/>
            </CognitiveAnalysisErrorBoundary>);
        }

        expect(screen.getByRole('textbox', { name: /feedback/i })).toBeInTheDocument();
    });
});

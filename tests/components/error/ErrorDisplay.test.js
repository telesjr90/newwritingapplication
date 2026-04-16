import { fireEvent, render, screen } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { ErrorDisplay } from '../../../components/error/ErrorDisplay';
import { AnalysisError } from '../../../services/errorService';

describe('ErrorDisplay', () => {
    const mockRetry = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('displays regular error message', () => {
        render(<ErrorDisplay error={new Error('Test error')}/>);
        expect(screen.getByText('Test error')).toBeInTheDocument();
    });

    it('displays analysis error with code', () => {
        const error = new AnalysisError('Test error', {
            code: 'TEST_001',
            severity: 'high'
        });
        render(<ErrorDisplay error={error}/>);
        expect(screen.getByText('Analysis Error (TEST_001)')).toBeInTheDocument();
        expect(screen.getByText('Test error')).toBeInTheDocument();
    });

    it('shows retry button with remaining attempts', () => {
        render(<ErrorDisplay error={new Error('Test error')} onRetry={mockRetry} retryCount={1} maxRetries={3}/>);
        const retryButton = screen.getByText('Try Again (2 attempts remaining)');
        expect(retryButton).toBeInTheDocument();
        fireEvent.click(retryButton);
        expect(mockRetry).toHaveBeenCalled();
    });

    it('hides retry button when max retries reached', () => {
        render(<ErrorDisplay error={new Error('Test error')} onRetry={mockRetry} retryCount={3} maxRetries={3}/>);
        expect(screen.queryByText(/try again/i)).not.toBeInTheDocument();
    });

    it('applies correct color based on severity', () => {
        const error = new AnalysisError('Test error', {
            severity: 'high'
        });
        const { container } = render(<ErrorDisplay error={error}/>);
        expect(container.firstChild).toHaveClass('bg-red-50');
    });
});

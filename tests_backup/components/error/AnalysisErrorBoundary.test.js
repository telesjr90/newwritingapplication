import { fireEvent, render, screen, waitFor } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { AnalysisErrorBoundary } from '../../../components/error/AnalysisErrorBoundary';
import { errorService } from '../../../services/errorService';

vi.mock('../../../services/errorService', () => ({
    ...vi.importActual('../../../services/errorService'),
    errorService: {
        logError: vi.fn(),
        reportUserFeedback: vi.fn(),
        categorizeError: vi.fn().mockReturnValue('medium')
    }
}));

const ErrorComponent = ({ message = 'Test error' }) => {
    throw new Error(message);
};

describe('AnalysisErrorBoundary', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders children when no error occurs', () => {
        render(<AnalysisErrorBoundary>
            <div>Test Content</div>
        </AnalysisErrorBoundary>);
        expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('handles errors and shows error display', () => {
        render(<AnalysisErrorBoundary>
            <ErrorComponent />
        </AnalysisErrorBoundary>);
        expect(screen.getByText('Test error')).toBeInTheDocument();
        expect(errorService.logError).toHaveBeenCalled();
    });

    it('supports retry mechanism', () => {
        render(<AnalysisErrorBoundary maxRetries={2}>
            <ErrorComponent />
        </AnalysisErrorBoundary>);

        // First retry
        fireEvent.click(screen.getByText(/try again/i));
        expect(screen.getByText(/1 attempts remaining/i)).toBeInTheDocument();

        // Second retry
        fireEvent.click(screen.getByText(/try again/i));
        expect(screen.queryByText(/try again/i)).not.toBeInTheDocument();
        expect(screen.getByText(/help us improve/i)).toBeInTheDocument();
    });

    it('handles feedback submission', async () => {
        errorService.reportUserFeedback.mockResolvedValueOnce(undefined);
        render(<AnalysisErrorBoundary maxRetries={0}>
            <ErrorComponent />
        </AnalysisErrorBoundary>);

        const textarea = screen.getByPlaceholderText(/what were you trying to do/i);
        fireEvent.change(textarea, { target: { value: 'Test feedback' } });
        fireEvent.click(screen.getByText('Send Feedback'));

        await waitFor(() => {
            expect(errorService.reportUserFeedback).toHaveBeenCalledWith(expect.any(Error), 'Test feedback');
        });
    });

    it('renders custom fallback when provided', () => {
        const fallback = <div>Custom Error UI</div>;
        render(<AnalysisErrorBoundary fallback={fallback}>
            <ErrorComponent />
        </AnalysisErrorBoundary>);
        expect(screen.getByText('Custom Error UI')).toBeInTheDocument();
    });
});

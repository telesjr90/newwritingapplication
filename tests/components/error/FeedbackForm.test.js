import { fireEvent, render, screen, waitFor } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
;
import { FeedbackForm } from '../../../components/error/FeedbackForm';

describe('FeedbackForm', () => {
    const mockSubmit = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders feedback form', () => {
        render(<FeedbackForm onSubmit={mockSubmit}/>);
        expect(screen.getByText('Help us improve')).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/what were you trying to do/i)).toBeInTheDocument();
        expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('handles feedback submission', async () => {
        mockSubmit.mockResolvedValueOnce(undefined);
        render(<FeedbackForm onSubmit={mockSubmit}/>);

        const textarea = screen.getByPlaceholderText(/what were you trying to do/i);
        const submitButton = screen.getByRole('button');

        fireEvent.change(textarea, { target: { value: 'Test feedback' } });
        fireEvent.click(submitButton);

        expect(submitButton).toBeDisabled();
        expect(screen.getByText('Sending...')).toBeInTheDocument();

        await waitFor(() => {
            expect(mockSubmit).toHaveBeenCalledWith('Test feedback');
            expect(textarea).toHaveValue('');
            expect(submitButton).toBeEnabled();
            expect(screen.getByText('Send Feedback')).toBeInTheDocument();
        });
    });

    it('prevents submission of empty feedback', () => {
        render(<FeedbackForm onSubmit={mockSubmit}/>);
        const submitButton = screen.getByRole('button');

        expect(submitButton).toBeDisabled();
        fireEvent.change(screen.getByPlaceholderText(/what were you trying to do/i), {
            target: { value: '   ' }
        });
        expect(submitButton).toBeDisabled();
    });

    it('handles submission errors', async () => {
        mockSubmit.mockRejectedValueOnce(new Error('Submission failed'));
        render(<FeedbackForm onSubmit={mockSubmit}/>);

        const textarea = screen.getByPlaceholderText(/what were you trying to do/i);
        fireEvent.change(textarea, { target: { value: 'Test feedback' } });
        fireEvent.click(screen.getByRole('button'));

        await waitFor(() => {
            expect(screen.getByRole('button')).toBeEnabled();
            expect(textarea).toHaveValue('Test feedback');
        });
    });
});

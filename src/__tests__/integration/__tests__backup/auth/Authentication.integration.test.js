import { fireEvent, render, screen } from '../../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, vi } from 'vitest';
;
import { AuthProvider } from '../../../contexts/AuthContext';
import { Authentication } from '../../../components/auth/Authentication';
import { mockAuth } from '../../mocks/firebase';

// Mock fetch globally
global.fetch = vi.fn();
const mockFetch = vi.fn();

describe('Authentication Integration Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        global.fetch = mockFetch;
    });

    it('should handle successful login flow', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: () => Promise.resolve({ token: 'test-token' })
        });

        render(
            <AuthProvider>
                <Authentication />
            </AuthProvider>
        );

        // Fill in login form
        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'test@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/password/i), {
            target: { value: 'password123' }
        });

        // Submit form
        fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

        // Verify API call
        expect(mockFetch).toHaveBeenCalledWith(
            expect.stringContaining('/api/auth/login'),
            expect.objectContaining({
                method: 'POST',
                body: expect.any(String)
            })
        );
    });

    it('should handle login error flow', async () => {
        mockFetch.mockRejectedValueOnce(new Error('Invalid credentials'));

        render(
            <AuthProvider>
                <Authentication />
            </AuthProvider>
        );

        // Fill in login form with invalid credentials
        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'invalid@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/password/i), {
            target: { value: 'wrongpassword' }
        });

        // Submit form
        fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

        // Verify error handling
        expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();
    });
});

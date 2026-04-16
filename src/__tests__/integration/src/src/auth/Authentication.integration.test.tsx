import { fireEvent, render, screen, waitFor } from '../core/test-utils';
import React from 'react';
;
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../../../services/auth';
import { LoginView } from '../../../components/auth/LoginView';
import { ProtectedView } from '../../../components/auth/ProtectedView';

// Mock fetch for API calls
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('Authentication Integration', () => {
  const mockToken = 'mock-jwt-token';
  const mockUser = {
    sub: 'user-123',
    email: 'test@example.com',
    role: 'admin',
    permissions: ['read', 'write'],
    exp: Date.now() / 1000 + 3600
  };

  beforeEach(() => {
    localStorage.clear();
    mockFetch.mockClear();
  });

  const renderApp = () => {
    return render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginView />} />
            <Route 
              path="/protected" 
              element={
                <ProtectedView 
                  requiredRoles={['admin']} 
                  requiredPermissions={['read']} 
                />
              } 
            />
            <Route path="/unauthorized" element={<div>Unauthorized</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
  };

  it('completes full authentication flow', async () => {
    // Mock successful login
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ token: mockToken })
    });

    renderApp();

    // Fill in login form
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' }
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'Password123!' }
    });

    // Submit form
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    // Wait for redirect to protected route
    await waitFor(() => {
      expect(screen.getByText(/protected content/i)).toBeInTheDocument();
    });

    // Verify token is stored
    expect(localStorage.getItem('auth_token')).toBe(mockToken);
  });

  it('handles login failure', async () => {
    // Mock failed login
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ message: 'Invalid credentials' })
    });

    renderApp();

    // Fill in login form with invalid credentials
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' }
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'wrong-password' }
    });

    // Submit form
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    // Verify error message
    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });

    // Verify we're still on login page
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('handles token expiration', async () => {
    // Set expired token
    const expiredToken = 'expired-token';
    localStorage.setItem('auth_token', expiredToken);

    renderApp();

    // Should redirect to login
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
    });

    // Token should be removed
    expect(localStorage.getItem('auth_token')).toBeNull();
  });

  it('handles unauthorized access', async () => {
    // Mock successful login but with insufficient permissions
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ 
        token: mockToken,
        user: { ...mockUser, role: 'user', permissions: [] }
      })
    });

    renderApp();

    // Login
    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' }
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'Password123!' }
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    // Should redirect to unauthorized
    await waitFor(() => {
      expect(screen.getByText(/unauthorized/i)).toBeInTheDocument();
    });
  });
}); 
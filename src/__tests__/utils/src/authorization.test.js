import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
"use strict";
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { AuthProvider } from '../../contexts/AuthContext';
import { useAuth } from '../../hooks/useAuth';

vi.mock('../../hooks/useAuth', () => ({
  useAuth: vi.fn()
}));

describe('Authorization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should authorize user with valid credentials', async () => {
    const mockAuth = {
      isAuthenticated: true,
      user: { id: '1', role: 'admin' },
      login: vi.fn().mockResolvedValue(true)
    };

    useAuth.mockReturnValue(mockAuth);

    render(
      <AuthProvider>
        <div>Authorized Content</div>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Authorized Content')).toBeInTheDocument();
    });
  });

  it('should handle unauthorized access', async () => {
    const mockAuth = {
      isAuthenticated: false,
      user: null,
      login: vi.fn().mockRejectedValue(new Error('Unauthorized'))
    };

    useAuth.mockReturnValue(mockAuth);

    render(
      <AuthProvider>
        <div>Protected Content</div>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
      expect(screen.getByText(/unauthorized/i)).toBeInTheDocument();
    });
  });
});

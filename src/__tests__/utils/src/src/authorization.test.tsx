import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
  ProtectedRoute,
  useAuthorization,
  withAuthorization,
} from '../core/authorization';
import { render, screen } from './core/test-utils';
// Mock auth hook
jest.mock('../../services/auth', () => ({
  useAuth: jest.fn(),
}));

describe('Authorization', () => {
  const mockUser = {
    sub: 'user-123',
    email: 'test@example.com',
    role: 'admin',
    permissions: ['read', 'write'],
    exp: Date.now() / 1000 + 3600,
  };

  beforeEach(() => {
    (require('../../services/auth') as any).useAuth.mockReturnValue({
      user: mockUser,
      loading: false,
    });
  });

  describe('useAuthorization', () => {
    it('checks permissions correctly', () => {
      const { result } = renderHook(() => useAuthorization());

      expect(result.current.hasPermission('read')).toBe(true);
      expect(result.current.hasPermission('delete')).toBe(false);
    });

    it('checks roles correctly', () => {
      const { result } = renderHook(() => useAuthorization());

      expect(result.current.hasRole('admin')).toBe(true);
      expect(result.current.hasRole('user')).toBe(false);
    });

    it('validates complex authorization rules', () => {
      const { result } = renderHook(() => useAuthorization());

      expect(
        result.current.isAuthorized({
          requiredPermissions: ['read', 'write'],
          requiredRoles: ['admin'],
        })
      ).toBe(true);

      expect(
        result.current.isAuthorized({
          requiredPermissions: ['delete'],
          requiredRoles: ['admin'],
        })
      ).toBe(false);
    });
  });

  describe('withAuthorization HOC', () => {
    const TestComponent = () => <div>Protected Content</div>;
    const ProtectedComponent = withAuthorization(TestComponent, {
      requiredPermissions: ['read'],
      requiredRoles: ['admin'],
    });

    it('renders component when authorized', () => {
      render(<ProtectedComponent />);
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('shows unauthorized message when not authorized', () => {
      (require('../../services/auth') as any).useAuth.mockReturnValue({
        user: { ...mockUser, role: 'user' },
        loading: false,
      });

      render(<ProtectedComponent />);
      expect(screen.getByText(/don't have permission/)).toBeInTheDocument();
    });
  });

  describe('ProtectedRoute', () => {
    const TestComponent = () => <div>Protected Page</div>;

    it('renders protected content when authorized', () => {
      render(
        <MemoryRouter>
          <Routes>
            <Route
              path="/"
              element={
                <ProtectedRoute config={{ requiredRoles: ['admin'] }}>
                  <TestComponent />
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByText('Protected Page')).toBeInTheDocument();
    });

    it('redirects to login when not authenticated', () => {
      (require('../../services/auth') as any).useAuth.mockReturnValue({
        user: null,
        loading: false,
      });

      render(
        <MemoryRouter>
          <Routes>
            <Route
              path="/"
              element={
                <ProtectedRoute config={{ requiredRoles: ['admin'] }}>
                  <TestComponent />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });

    it('shows loading state', () => {
      (require('../../services/auth') as any).useAuth.mockReturnValue({
        user: null,
        loading: true,
      });

      render(
        <MemoryRouter>
          <ProtectedRoute config={{ requiredRoles: ['admin'] }}>
            <TestComponent />
          </ProtectedRoute>
        </MemoryRouter>
      );

      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });
  });
});

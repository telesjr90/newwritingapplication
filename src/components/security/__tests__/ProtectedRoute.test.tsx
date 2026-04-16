import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { authService } from '../../../services/security/AuthService';
import { PermissionBased, ProtectedRoute, RoleBased, withProtection } from '../ProtectedRoute';

// Mock AuthService
jest.mock('../../../services/security/AuthService', () => ({
  authService: {
    isAuthenticated: jest.fn(),
    isTokenExpired: jest.fn(),
    getCurrentUser: jest.fn(),
    hasAnyRole: jest.fn(),
    hasAllRoles: jest.fn(),
    logout: jest.fn(),
  },
}));

// Mock sessionStorage
const mockSessionStorage = {
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'sessionStorage', { value: mockSessionStorage });

describe('ProtectedRoute', () => {
  const mockUser = {
    id: '123',
    email: 'test@example.com',
    username: 'testuser',
    roles: ['user'],
  };

  const TestComponent = () => <div>Protected Content</div>;
  const UnauthorizedComponent = () => <div>Unauthorized</div>;
  const LoginComponent = () => <div>Login Page</div>;

  beforeEach(() => {
    jest.clearAllMocks();
    (authService.isAuthenticated as jest.Mock).mockReturnValue(true);
    (authService.isTokenExpired as jest.Mock).mockReturnValue(false);
    (authService.getCurrentUser as jest.Mock).mockReturnValue(mockUser);
    (authService.hasAnyRole as jest.Mock).mockReturnValue(true);
  });

  const renderWithRouter = (component: React.ReactNode, initialRoute = '/') => {
    return render(
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/login" element={<LoginComponent />} />
          <Route path="/unauthorized" element={<UnauthorizedComponent />} />
          <Route path="/" element={component} />
        </Routes>
      </MemoryRouter>
    );
  };

  describe('ProtectedRoute Component', () => {
    it('should render children when authenticated', () => {
      renderWithRouter(
        <ProtectedRoute>
          <TestComponent />
        </ProtectedRoute>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should redirect to login when not authenticated', () => {
      (authService.isAuthenticated as jest.Mock).mockReturnValue(false);

      renderWithRouter(
        <ProtectedRoute>
          <TestComponent />
        </ProtectedRoute>
      );

      expect(screen.getByText('Login Page')).toBeInTheDocument();
      expect(mockSessionStorage.setItem).toHaveBeenCalledWith('redirectPath', '/');
    });

    it('should redirect to unauthorized when role check fails', () => {
      (authService.hasAnyRole as jest.Mock).mockReturnValue(false);

      renderWithRouter(
        <ProtectedRoute requiredRoles={['admin']}>
          <TestComponent />
        </ProtectedRoute>
      );

      expect(screen.getByText('Unauthorized')).toBeInTheDocument();
    });

    it('should redirect to unauthorized when permission check fails', () => {
      const checkPermissions = (user: any) => user.id === '456';

      renderWithRouter(
        <ProtectedRoute checkPermissions={checkPermissions}>
          <TestComponent />
        </ProtectedRoute>
      );

      expect(screen.getByText('Unauthorized')).toBeInTheDocument();
    });

    it('should logout when token is expired', () => {
      (authService.isTokenExpired as jest.Mock).mockReturnValue(true);

      renderWithRouter(
        <ProtectedRoute>
          <TestComponent />
        </ProtectedRoute>
      );

      expect(authService.logout).toHaveBeenCalled();
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });
  });

  describe('withProtection HOC', () => {
    const ProtectedComponent = withProtection(TestComponent, {
      requiredRoles: ['admin'],
    });

    it('should render component when conditions are met', () => {
      renderWithRouter(<ProtectedComponent />);

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should not render component when conditions are not met', () => {
      (authService.hasAnyRole as jest.Mock).mockReturnValue(false);

      renderWithRouter(<ProtectedComponent />);

      expect(screen.getByText('Unauthorized')).toBeInTheDocument();
    });
  });

  describe('RoleBased Component', () => {
    it('should render children when user has required role', () => {
      render(
        <RoleBased roles={['user']}>
          <TestComponent />
        </RoleBased>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should render fallback when user does not have required role', () => {
      (authService.hasAnyRole as jest.Mock).mockReturnValue(false);

      render(
        <RoleBased roles={['admin']} fallback={<div>No Access</div>}>
          <TestComponent />
        </RoleBased>
      );

      expect(screen.getByText('No Access')).toBeInTheDocument();
    });

    it('should render nothing when no fallback is provided', () => {
      (authService.hasAnyRole as jest.Mock).mockReturnValue(false);

      const { container } = render(
        <RoleBased roles={['admin']}>
          <TestComponent />
        </RoleBased>
      );

      expect(container.firstChild).toBeNull();
    });
  });

  describe('PermissionBased Component', () => {
    const checkPermission = (user: any) => user.id === '123';

    it('should render children when permission check passes', () => {
      render(
        <PermissionBased check={checkPermission}>
          <TestComponent />
        </PermissionBased>
      );

      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('should render fallback when permission check fails', () => {
      const failingCheck = (user: any) => user.id === '456';

      render(
        <PermissionBased check={failingCheck} fallback={<div>No Permission</div>}>
          <TestComponent />
        </PermissionBased>
      );

      expect(screen.getByText('No Permission')).toBeInTheDocument();
    });

    it('should render nothing when no fallback is provided and check fails', () => {
      const failingCheck = (user: any) => user.id === '456';

      const { container } = render(
        <PermissionBased check={failingCheck}>
          <TestComponent />
        </PermissionBased>
      );

      expect(container.firstChild).toBeNull();
    });

    it('should handle null user gracefully', () => {
      (authService.getCurrentUser as jest.Mock).mockReturnValue(null);

      const { container } = render(
        <PermissionBased check={checkPermission}>
          <TestComponent />
        </PermissionBased>
      );

      expect(container.firstChild).toBeNull();
    });
  });
});

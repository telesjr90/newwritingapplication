import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authService } from '../../services/security/AuthService';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
  redirectPath?: string;
  checkPermissions?: (user: any) => boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles = [],
  redirectPath = '/login',
  checkPermissions,
}) => {
  const location = useLocation();

  useEffect(() => {
    // Check token expiration
    if (authService.isTokenExpired()) {
      authService.logout();
    }
  }, []);

  // Check if user is authenticated
  if (!authService.isAuthenticated()) {
    // Save the attempted URL for redirecting after login
    const currentPath = `${location.pathname}${location.search}${location.hash}`;
    sessionStorage.setItem('redirectPath', currentPath);

    return <Navigate to={redirectPath} replace state={{ from: location }} />;
  }

  const user = authService.getCurrentUser();

  // Check required roles
  if (requiredRoles.length > 0 && !authService.hasAnyRole(requiredRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Check custom permissions if provided
  if (checkPermissions && user && !checkPermissions(user)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

// Higher-order component for protecting components
export const withProtection = (
  WrappedComponent: React.ComponentType<any>,
  options: Omit<ProtectedRouteProps, 'children'> = {}
) => {
  return function ProtectedComponent(props: any) {
    return (
      <ProtectedRoute {...options}>
        <WrappedComponent {...props} />
      </ProtectedRoute>
    );
  };
};

// Role-based component protection
interface RoleBasedProps {
  children: React.ReactNode;
  roles: string[];
  fallback?: React.ReactNode;
}

export const RoleBased: React.FC<RoleBasedProps> = ({ children, roles, fallback = null }) => {
  if (authService.hasAnyRole(roles)) {
    return <>{children}</>;
  }
  return <>{fallback}</>;
};

// Permission-based component protection
interface PermissionBasedProps {
  children: React.ReactNode;
  check: (user: any) => boolean;
  fallback?: React.ReactNode;
}

export const PermissionBased: React.FC<PermissionBasedProps> = ({
  children,
  check,
  fallback = null,
}) => {
  const user = authService.getCurrentUser();
  if (user && check(user)) {
    return <>{children}</>;
  }
  return <>{fallback}</>;
};

// Example usage:
// const ProtectedComponent = withProtection(MyComponent, {
//   requiredRoles: ['admin'],
//   checkPermissions: (user) => user.hasAccess,
// });

// <RoleBased roles={['admin', 'editor']}>
//   <AdminPanel />
// </RoleBased>

// <PermissionBased check={(user) => user.canEditDocument}>
//   <EditButton />
// </PermissionBased>

import { useAuth } from '@/utils/services/auth';

type Permission = string;
type Role = 'user' | 'admin' | 'analyst';

interface AuthorizationConfig {
  requiredPermissions?: Permission[];
  requiredRoles?: Role[];
  anyPermission?: boolean;
  anyRole?: boolean;
}

export function useAuthorization() {
  const { user } = useAuth();

  const hasPermission = (permission: Permission): boolean => {
    if (!user) {return false;}
    return user.permissions.includes(permission);
  };

  const hasRole = (role: Role): boolean => {
    if (!user) {return false;}
    return user.role === role;
  };

  const isAuthorized = (config: AuthorizationConfig): boolean => {
    if (!user) {return false;}

    if (config.requiredRoles) {
      const hasRequiredRole = config.requiredRoles.some(role => hasRole(role));
      if (!hasRequiredRole && !config.anyRole) {return false;}
    }

    if (config.requiredPermissions) {
      const hasRequiredPermissions = config.anyPermission
        ? config.requiredPermissions.some(perm => hasPermission(perm))
        : config.requiredPermissions.every(perm => hasPermission(perm));
      if (!hasRequiredPermissions) {return false;}
    }

    return true;
  };

  return { hasPermission, hasRole, isAuthorized };
}

// Authorization HOC
export function withAuthorization(
  WrappedComponent: React.ComponentType<any>,
  config: AuthorizationConfig
) {
  return function AuthorizedComponent(props: any) {
    const { isAuthorized } = useAuthorization();
    const { user } = useAuth();

    if (!user) {
      return <div>Please log in to access this feature.</div>;
    }

    if (!isAuthorized(config)) {
      return <div>You don't have permission to access this feature.</div>;
    }

    return <WrappedComponent {...props} />;
  };
}

// Protected route component
export function ProtectedRoute({ 
  children, 
  config 
}: { 
  children: React.ReactNode;
  config: AuthorizationConfig;
}) {
  const { isAuthorized } = useAuthorization();
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (!isAuthorized(config)) {
    return <Navigate to="/unauthorized" />;
  }

  return <>{children}</>;
} 

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuthorization = useAuthorization;
exports.withAuthorization = withAuthorization;
exports.ProtectedRoute = ProtectedRoute;
const auth_1 = require("../services/auth");
function useAuthorization() {
    const { user } = (0, auth_1.useAuth)();
    const hasPermission = (permission) => {
        if (!user)
            return false;
        return user.permissions.includes(permission);
    };
    const hasRole = (role) => {
        if (!user)
            return false;
        return user.role === role;
    };
    const isAuthorized = (config) => {
        if (!user)
            return false;
        if (config.requiredRoles) {
            const hasRequiredRole = config.requiredRoles.some(role => hasRole(role));
            if (!hasRequiredRole && !config.anyRole)
                return false;
        }
        if (config.requiredPermissions) {
            const hasRequiredPermissions = config.anyPermission
                ? config.requiredPermissions.some(perm => hasPermission(perm))
                : config.requiredPermissions.every(perm => hasPermission(perm));
            if (!hasRequiredPermissions)
                return false;
        }
        return true;
    };
    return { hasPermission, hasRole, isAuthorized };
}
// Authorization HOC
function withAuthorization(WrappedComponent, config) {
    return function AuthorizedComponent(props) {
        const { isAuthorized } = useAuthorization();
        const { user } = (0, auth_1.useAuth)();
        if (!user) {
            return Please;
            log in to;
            access;
            this;
            feature. < /div>;
        }
        if (!isAuthorized(config)) {
            return You;
            don;
            't have permission to access this feature.</div>;;
        }
        return { ...props } /  > ;
    };
}
// Protected route component
function ProtectedRoute({ children, config }) {
    const { isAuthorized } = useAuthorization();
    const { user, loading } = (0, auth_1.useAuth)();
    if (loading) {
        return Loading;
        /div>;
    }
    if (!user) {
        return to;
        "/login" /  > ;
    }
    if (!isAuthorized(config)) {
        return to;
        "/unauthorized" /  > ;
    }
    return { children } < />;
}

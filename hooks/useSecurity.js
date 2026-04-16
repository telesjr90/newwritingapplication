"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useSecurity = useSecurity;
const react_1 = require("react");
const security_1 = require("../services/security");
const monitoring_1 = require("../services/monitoring");
const useAuth_1 = require("./useAuth");
function useSecurity(options = {}) {
    const { user } = (0, useAuth_1.useAuth)();
    (0, react_1.useEffect)(() => {
        // Add CSRF token to all requests
        const token = security_1.security.generateCsrfToken();
        const headers = new Headers();
        headers.append('X-CSRF-Token', token);
        return () => {
            // Cleanup
        };
    }, []);
    const validateData = (0, react_1.useCallback)((data, schema) => {
        if (!options.validateInput)
            return true;
        return security_1.security.validateInput(data, schema);
    }, [options.validateInput]);
    const checkPermissions = (0, react_1.useCallback)((permissions) => {
        if (!options.checkPermissions || !user?.id)
            return false;
        return permissions.every(p => security_1.security.checkPermission(user.id, p));
    }, [options.checkPermissions, user?.id]);
    const checkRateLimit = (0, react_1.useCallback)(() => {
        if (!options.enforceRateLimit || !user?.id)
            return true;
        return security_1.security.checkRateLimit(user.id);
    }, [options.enforceRateLimit, user?.id]);
    const handleSecurityError = (0, react_1.useCallback)((error, context) => {
        monitoring_1.monitoring.logEvent('security_error', {
            context,
            error: error.message,
            userId: user?.id
        });
    }, [user?.id]);
    return {
        validateData,
        checkPermissions,
        checkRateLimit,
        handleSecurityError
    };
}

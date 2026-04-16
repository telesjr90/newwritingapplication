"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthProvider = AuthProvider;
exports.useAuth = useAuth;
const react_1 = __importStar(require("react"));
const monitoring_1 = require("../services/monitoring");
const AuthContext = (0, react_1.createContext)(undefined);
function AuthProvider({ children }) {
    const [state, setState] = (0, react_1.useState)({
        user: null,
        isAuthenticated: false,
        isLoading: true,
        error: null
    });
    (0, react_1.useEffect)(() => {
        // Check for existing session
        const checkAuth = async () => {
            try {
                const session = localStorage.getItem('auth_session');
                if (session) {
                    const user = JSON.parse(session);
                    setState(prev => ({
                        ...prev,
                        user,
                        isAuthenticated: true,
                        isLoading: false
                    }));
                    monitoring_1.monitoring.logEvent('auth_session_restored');
                }
                else {
                    setState(prev => ({ ...prev, isLoading: false }));
                }
            }
            catch (error) {
                setState(prev => ({
                    ...prev,
                    error: error,
                    isLoading: false
                }));
                monitoring_1.monitoring.logError('auth_session_restore_error', { error });
            }
        };
        checkAuth();
    }, []);
    const login = async (credentials) => {
        try {
            // Implement actual login logic here
            const user = {
                id: '1',
                name: 'Test User',
                status: 'online',
                lastActive: new Date()
            };
            setState({
                user,
                isAuthenticated: true,
                isLoading: false,
                error: null
            });
            localStorage.setItem('auth_session', JSON.stringify(user));
            monitoring_1.monitoring.logEvent('user_logged_in');
        }
        catch (error) {
            setState(prev => ({
                ...prev,
                error: error,
                isLoading: false
            }));
            monitoring_1.monitoring.logError('login_error', { error });
            throw error;
        }
    };
    const logout = async () => {
        try {
            localStorage.removeItem('auth_session');
            setState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
                error: null
            });
            monitoring_1.monitoring.logEvent('user_logged_out');
        }
        catch (error) {
            monitoring_1.monitoring.logError('logout_error', { error });
            throw error;
        }
    };
    const updateProfile = async (updates) => {
        try {
            const updatedUser = { ...state.user, ...updates };
            setState(prev => ({
                ...prev,
                user: updatedUser
            }));
            localStorage.setItem('auth_session', JSON.stringify(updatedUser));
            monitoring_1.monitoring.logEvent('profile_updated');
        }
        catch (error) {
            monitoring_1.monitoring.logError('profile_update_error', { error });
            throw error;
        }
    };
    return (<AuthContext.Provider value={{
            ...state,
            login,
            logout,
            updateProfile
        }}>
      {children}
    </AuthContext.Provider>);
}
function useAuth() {
    const context = (0, react_1.useContext)(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.environment = void 0;
function getEnvironment() {
    const env = import.meta.env.VITE_APP_ENV || 'development';
    const baseConfig = {
        apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000',
        wsUrl: import.meta.env.VITE_WS_URL || 'ws://localhost:3001',
        environment: 'development',
        debug: true,
        features: {
            analytics: false,
            errorReporting: false,
            performanceMonitoring: false
        }
    };
    switch (env) {
        case 'production':
            return {
                ...baseConfig,
                environment: 'production',
                debug: false,
                features: {
                    analytics: true,
                    errorReporting: true,
                    performanceMonitoring: true
                }
            };
        case 'staging':
            return {
                ...baseConfig,
                environment: 'staging',
                debug: true,
                features: {
                    analytics: true,
                    errorReporting: true,
                    performanceMonitoring: true
                }
            };
        default:
            return baseConfig;
    }
}
exports.environment = getEnvironment();

interface Environment {
    apiUrl: string;
    wsUrl: string;
    environment: 'development' | 'staging' | 'production';
    debug: boolean;
    features: {
        analytics: boolean;
        errorReporting: boolean;
        performanceMonitoring: boolean;
    };
}

function getEnvironment(): Environment {
    const env = import.meta.env.VITE_APP_ENV || 'development';
    
    const baseConfig: Environment = {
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

export const environment = getEnvironment(); 
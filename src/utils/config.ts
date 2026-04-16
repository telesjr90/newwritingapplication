interface EnvironmentConfig {
    googleAnalytics: {
        trackingId: string;
    };
    dialogflow: {
        projectId: string;
    };
    googleCloud: {
        apiKey: string;
    };
    conceptNet: {
        apiEndpoint: string;
    };
}

export const config: EnvironmentConfig = {
    googleAnalytics: {
        trackingId: import.meta.env.VITE_GOOGLE_ANALYTICS_TRACKING_ID,
    },
    dialogflow: {
        projectId: import.meta.env.VITE_DIALOGFLOW_PROJECT_ID,
    },
    googleCloud: {
        apiKey: import.meta.env.VITE_GOOGLE_CLOUD_API_KEY,
    },
    conceptNet: {
        apiEndpoint: import.meta.env.VITE_CONCEPTNET_API_ENDPOINT,
    },
};

// Validate environment variables
const validateConfig = () => {
    const requiredVars = [
        'VITE_GOOGLE_ANALYTICS_TRACKING_ID',
        'VITE_DIALOGFLOW_PROJECT_ID',
        'VITE_GOOGLE_CLOUD_API_KEY',
        'VITE_CONCEPTNET_API_ENDPOINT',
    ];

    const missingVars = requiredVars.filter(
        (varName) => !import.meta.env[varName]
    );

    if (missingVars.length > 0) {
        throw new Error(
            `Missing required environment variables: ${missingVars.join(', ')}`
        );
    }
};

validateConfig(); 
import { config } from 'dotenv';

export const getAPIConfig = (service: string): Record<string, string> => {
    config(); // Load environment variables

    switch(service) {
        case 'google-cloud':
            return {
                apiKey: process.env.GOOGLE_CLOUD_API_KEY!,
                projectId: process.env.DIALOGFLOW_PROJECT_ID!
            };
        case 'firebase':
            return {
                apiKey: process.env.FIREBASE_API_KEY!,
                projectId: process.env.FIREBASE_PROJECT_ID!
            };
        // Add other services
        default:
            throw new Error(`Unknown service: ${service}`);
    }
}; 
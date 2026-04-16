/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_GOOGLE_ANALYTICS_TRACKING_ID: string;
    readonly VITE_DIALOGFLOW_PROJECT_ID: string;
    readonly VITE_GOOGLE_CLOUD_API_KEY: string;
    readonly VITE_CONCEPTNET_API_ENDPOINT: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
} 
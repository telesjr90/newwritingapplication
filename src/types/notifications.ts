export interface NotificationConfig {
    duration?: number;
    position?: 'top' | 'bottom';
    theme?: 'light' | 'dark';
}

export interface NotificationMessage {
    id: string;
    type: 'success' | 'error' | 'info';
    message: string;
    timestamp: number;
}

export interface NotificationPreferences {
    email: boolean;
    push: boolean;
    collaborationAlerts: boolean;
} 
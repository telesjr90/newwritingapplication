export interface AccessibilityConfig {
    highContrast?: boolean;
    fontSize?: 'small' | 'medium' | 'large';
    animations?: 'enabled' | 'reduced' | 'disabled';
    screenReader?: boolean;
}

export interface AccessibilityState {
    config: AccessibilityConfig;
    announcements: string[];
    focusHistory: string[];
}

export interface AccessibilityContext {
    state: AccessibilityState;
    updateConfig: (config: Partial<AccessibilityConfig>) => void;
    announce: (message: string) => void;
} 
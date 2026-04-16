export interface SecurityConfig {
    maxAttempts: number;
    lockoutDuration: number;
}

export interface ValidationResult {
    isValid: boolean;
    errors?: string[];
}

export interface SecurityMetrics {
    failedAttempts: number;
    lastAttemptTime: number;
} 
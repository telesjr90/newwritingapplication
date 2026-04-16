import { SecurityError } from '@/utils/errors';
import { createHash } from 'crypto';
import type { ValidationResult } from '@/utils/types/security';

export function hashData(data: string): string {
    return createHash('sha256').update(data).digest('hex');
}

export function validateToken(token: string): boolean {
    if (!token || token.length < 32) {
        throw new SecurityError('Invalid token length');
    }
    
    const validFormat = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/.test(token);
    if (!validFormat) {
        throw new SecurityError('Invalid token format');
    }
    
    return true;
}

export function sanitizeInput(input: string): string {
    return input
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/[<>"'&]/g, char => { // Escape special characters
            const escapeMap: Record<string, string> = {
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
                '&': '&amp;'
            };
            return escapeMap[char] || char;
        });
}

class SecurityService {
    private static instance: SecurityService;
    private keyRotationInterval = 24 * 60 * 60 * 1000; // 24 hours
    private lastRotation: Record<string, number> = {};
    
    private constructor() {
        this.startKeyRotationCheck();
    }
    
    static getInstance(): SecurityService {
        if (!SecurityService.instance) {
            SecurityService.instance = new SecurityService();
        }
        return SecurityService.instance;
    }

    private startKeyRotationCheck(): void {
        setInterval(() => {
            void this.checkKeyRotation();
        }, 60 * 60 * 1000); // Check every hour
    }

    private async checkKeyRotation(): Promise<void> {
        const now = Date.now();
        for (const [service, lastRotation] of Object.entries(this.lastRotation)) {
            if (now - lastRotation > this.keyRotationInterval) {
                await this.rotateKey(service);
            }
        }
    }
    
    validateInput(input: string, type: 'email' | 'username' | 'password'): boolean {
        const patterns: Record<string, RegExp> = {
            email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            username: /^[a-zA-Z0-9_-]{3,20}$/,
            password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/
        };
        return patterns[type].test(input);
    }

    async validateKey(key: string, service: string): Promise<ValidationResult> {
        try {
            if (!key.match(/^[A-Za-z0-9-_]{32,}$/)) {
                return { isValid: false, error: 'Invalid key format' };
            }

            const lastRotation = this.lastRotation[service] || 0;
            if (Date.now() - lastRotation > this.keyRotationInterval) {
                return { isValid: false, error: 'Key expired' };
            }

            return { isValid: true };
        } catch (error) {
            console.error('Key validation error:', error);
            return { isValid: false, error: 'Validation failed' };
        }
    }

    private async rotateKey(service: string): Promise<void> {
        try {
            this.lastRotation[service] = Date.now();
        } catch (error) {
            console.error(`Failed to rotate key for ${service}:`, error);
            throw new SecurityError(`Key rotation failed for ${service}`);
        }
    }
}

export const securityService = SecurityService.getInstance(); 

interface APIKeyConfig {
    key: string;
    service: string;
    rotationSchedule: number; // in days
    lastRotated: Date;
}

class APIKeyManager {
    private static validateKey(key: string, service: string): ValidationResult {
        // Implementation needed
    }

    private static rotateKey(service: string): Promise<void> {
        // Implementation needed
    }
} 

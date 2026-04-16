"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.securityService = void 0;
exports.hashData = hashData;
exports.validateToken = validateToken;
exports.sanitizeInput = sanitizeInput;
const errors_1 = require("./errors");
const crypto_1 = require("crypto");
function hashData(data) {
    return (0, crypto_1.createHash)('sha256').update(data).digest('hex');
}
function validateToken(token) {
    if (!token || token.length < 32) {
        throw new errors_1.SecurityError('Invalid token length');
    }
    const validFormat = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/.test(token);
    if (!validFormat) {
        throw new errors_1.SecurityError('Invalid token format');
    }
    return true;
}
function sanitizeInput(input) {
    return input
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/[<>"'&]/g, char => {
        const escapeMap = {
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
    constructor() {
        this.keyRotationInterval = 24 * 60 * 60 * 1000; // 24 hours
        this.lastRotation = {};
        this.startKeyRotationCheck();
    }
    static getInstance() {
        if (!SecurityService.instance) {
            SecurityService.instance = new SecurityService();
        }
        return SecurityService.instance;
    }
    startKeyRotationCheck() {
        setInterval(() => {
            void this.checkKeyRotation();
        }, 60 * 60 * 1000); // Check every hour
    }
    async checkKeyRotation() {
        const now = Date.now();
        for (const [service, lastRotation] of Object.entries(this.lastRotation)) {
            if (now - lastRotation > this.keyRotationInterval) {
                await this.rotateKey(service);
            }
        }
    }
    validateInput(input, type) {
        const patterns = {
            email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            username: /^[a-zA-Z0-9_-]{3,20}$/,
            password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/
        };
        return patterns[type].test(input);
    }
    async validateKey(key, service) {
        try {
            if (!key.match(/^[A-Za-z0-9-_]{32,}$/)) {
                return { isValid: false, error: 'Invalid key format' };
            }
            const lastRotation = this.lastRotation[service] || 0;
            if (Date.now() - lastRotation > this.keyRotationInterval) {
                return { isValid: false, error: 'Key expired' };
            }
            return { isValid: true };
        }
        catch (error) {
            console.error('Key validation error:', error);
            return { isValid: false, error: 'Validation failed' };
        }
    }
    async rotateKey(service) {
        try {
            this.lastRotation[service] = Date.now();
        }
        catch (error) {
            console.error(`Failed to rotate key for ${service}:`, error);
            throw new errors_1.SecurityError(`Key rotation failed for ${service}`);
        }
    }
}
exports.securityService = SecurityService.getInstance();
class APIKeyManager {
    static validateKey(key, service) {
        // Implementation needed
    }
    static rotateKey(service) {
        // Implementation needed
    }
}

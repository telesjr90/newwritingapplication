"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRateLimiter = exports.apiRateLimiter = exports.RateLimiter = void 0;
const errors_1 = require("./errors");
class RateLimiter {
    constructor(config) {
        this.requests = new Map();
        this.config = {
            errorMessage: 'Rate limit exceeded',
            ...config
        };
    }
    check(key) {
        const now = Date.now();
        const timestamps = this.requests.get(key) || [];
        const windowStart = now - this.config.windowMs;
        // Remove expired timestamps
        const validTimestamps = timestamps.filter(time => time > windowStart);
        if (validTimestamps.length >= this.config.maxRequests) {
            return false;
        }
        validTimestamps.push(now);
        this.requests.set(key, validTimestamps);
        return true;
    }
    async checkAndThrow(key) {
        if (!this.check(key)) {
            throw new errors_1.RateLimitError(this.config.errorMessage);
        }
    }
    reset(key) {
        this.requests.delete(key);
    }
    resetAll() {
        this.requests.clear();
    }
    getRequestCount(key) {
        const timestamps = this.requests.get(key) || [];
        const now = Date.now();
        return timestamps.filter(time => time > now - this.config.windowMs).length;
    }
    getRemainingRequests(key) {
        return Math.max(0, this.config.maxRequests - this.getRequestCount(key));
    }
}
exports.RateLimiter = RateLimiter;
// Create default rate limiters for different purposes
exports.apiRateLimiter = new RateLimiter({
    maxRequests: 100,
    windowMs: 60000, // 1 minute
    errorMessage: 'API rate limit exceeded. Please try again later.'
});
exports.authRateLimiter = new RateLimiter({
    maxRequests: 5,
    windowMs: 300000, // 5 minutes
    errorMessage: 'Too many authentication attempts. Please try again later.'
});

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const security_1 = require("./security");
describe('Security Utilities', () => {
    describe('sanitizeInput', () => {
        it('removes HTML tags', () => {
            const input = '<script>alert("xss")</script>Hello<p>World</p>';
            expect((0, security_1.sanitizeInput)(input)).toBe('HelloWorld');
        });
    });
    describe('RateLimiter', () => {
        let rateLimiter;
        beforeEach(() => {
            rateLimiter = new security_1.RateLimiter(2, 1000); // 2 requests per second
        });
        it('allows requests within limit', () => {
            expect(rateLimiter.checkLimit('user1')).toBe(true);
            expect(rateLimiter.checkLimit('user1')).toBe(true);
        });
        it('blocks requests over limit', () => {
            expect(rateLimiter.checkLimit('user1')).toBe(true);
            expect(rateLimiter.checkLimit('user1')).toBe(true);
            expect(rateLimiter.checkLimit('user1')).toBe(false);
        });
    });
    describe('hashData', () => {
        it('creates consistent hashes', () => {
            const data = 'test-data';
            const hash1 = (0, security_1.hashData)(data);
            const hash2 = (0, security_1.hashData)(data);
            expect(hash1).toBe(hash2);
        });
    });
});

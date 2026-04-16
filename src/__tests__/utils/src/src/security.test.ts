import { sanitizeInput, RateLimiter, hashData } from './security';

describe('Security Utilities', () => {
    describe('sanitizeInput', () => {
        it('removes HTML tags', () => {
            const input = '<script>alert("xss")</script>Hello<p>World</p>';
            expect(sanitizeInput(input)).toBe('HelloWorld');
        });
    });

    describe('RateLimiter', () => {
        let rateLimiter: RateLimiter;

        beforeEach(() => {
            rateLimiter = new RateLimiter(2, 1000); // 2 requests per second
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
            const hash1 = hashData(data);
            const hash2 = hashData(data);
            expect(hash1).toBe(hash2);
        });
    });
}); 
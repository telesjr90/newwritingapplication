import { hashData, validateToken, sanitizeInput, SecurityService } from '../core/security';
import { SecurityError } from '../core/errors';

describe('Security Utilities', () => {
    describe('hashData', () => {
        it('generates consistent hashes for same input', () => {
            const input = 'test-data';
            const hash1 = hashData(input);
            const hash2 = hashData(input);
            
            expect(hash1).toBe(hash2);
            expect(hash1).toHaveLength(64); // SHA-256 produces 64 char hex string
        });

        it('generates different hashes for different inputs', () => {
            const hash1 = hashData('test1');
            const hash2 = hashData('test2');
            
            expect(hash1).not.toBe(hash2);
        });
    });

    describe('validateToken', () => {
        it('validates correct JWT format', () => {
            const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U';
            expect(() => validateToken(validToken)).not.toThrow();
        });

        it('throws error for invalid token length', () => {
            expect(() => validateToken('short-token'))
                .toThrow(SecurityError);
            expect(() => validateToken('short-token'))
                .toThrow('Invalid token length');
        });

        it('throws error for invalid token format', () => {
            const invalidToken = 'a'.repeat(32); // Right length, wrong format
            expect(() => validateToken(invalidToken))
                .toThrow(SecurityError);
            expect(() => validateToken(invalidToken))
                .toThrow('Invalid token format');
        });
    });

    describe('sanitizeInput', () => {
        it('removes HTML tags', () => {
            const input = '<script>alert("xss")</script>Hello<p>World</p>';
            expect(sanitizeInput(input)).toBe('Hello World');
        });

        it('escapes special characters', () => {
            const input = '< > " \' &';
            expect(sanitizeInput(input)).toBe('&lt; &gt; &quot; &#39; &amp;');
        });

        it('handles empty input', () => {
            expect(sanitizeInput('')).toBe('');
        });
    });

    describe('SecurityService', () => {
        let securityService: SecurityService;

        beforeEach(() => {
            securityService = SecurityService.getInstance();
        });

        describe('validateInput', () => {
            it('validates email format', () => {
                expect(securityService.validateInput('test@example.com', 'email')).toBe(true);
                expect(securityService.validateInput('invalid-email', 'email')).toBe(false);
            });

            it('validates username format', () => {
                expect(securityService.validateInput('valid_user123', 'username')).toBe(true);
                expect(securityService.validateInput('inv@lid', 'username')).toBe(false);
            });

            it('validates password strength', () => {
                expect(securityService.validateInput('StrongPass123', 'password')).toBe(true);
                expect(securityService.validateInput('weak', 'password')).toBe(false);
            });

            it('returns false for unknown input type', () => {
                expect(securityService.validateInput('test', 'unknown' as any)).toBe(false);
            });
        });
    });
}); 
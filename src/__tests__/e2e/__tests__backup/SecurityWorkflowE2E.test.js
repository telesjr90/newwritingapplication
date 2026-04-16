"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const BeliefAnalysisSystem_1 = require("../../components/BeliefAnalysisSystem");
const TestDataGenerator_1 = require("../utils/TestDataGenerator");
const TestEnvironment_1 = require("../utils/TestEnvironment");
const SecurityContext_1 = require("../../utils/security/SecurityContext");
describe('Security Workflow E2E Tests', () => {
    let system;
    let securityContext;
    let testData;
    beforeAll(async () => {
        await (0, TestEnvironment_1.setupTestEnvironment)();
        system = new BeliefAnalysisSystem_1.BeliefAnalysisSystem();
        securityContext = new SecurityContext_1.SecurityContext();
        testData = (0, TestDataGenerator_1.generateTestData)(100);
    });
    afterAll(async () => {
        await (0, TestEnvironment_1.cleanupTestEnvironment)();
    });
    describe('Authentication Workflows', () => {
        it('should handle user authentication lifecycle', async () => {
            // Test user registration
            const credentials = {
                username: 'testuser',
                password: 'SecurePass123!',
                email: 'test@example.com'
            };
            const registration = await system.security.registerUser(credentials);
            expect(registration.success).toBe(true);
            expect(registration.userId).toBeDefined();
            // Test login
            const loginResult = await system.security.login(credentials);
            expect(loginResult.token).toBeDefined();
            expect(loginResult.expiresIn).toBeGreaterThan(0);
            // Test token validation
            const validationResult = await system.security.validateToken(loginResult.token);
            expect(validationResult.valid).toBe(true);
            expect(validationResult.userId).toBe(registration.userId);
            // Test logout
            await system.security.logout(loginResult.token);
            const postLogoutValidation = await system.security.validateToken(loginResult.token);
            expect(postLogoutValidation.valid).toBe(false);
        });
    });
    describe('Authorization Controls', () => {
        it('should enforce proper access controls', async () => {
            const adminToken = await system.security.loginAsAdmin();
            const userToken = await system.security.loginAsUser();
            // Test admin privileges
            const adminAccess = await system.security.performAdminAction(adminToken);
            expect(adminAccess.granted).toBe(true);
            // Test user restrictions
            await expect(system.security.performAdminAction(userToken)).rejects.toThrow('Unauthorized');
            // Test resource access
            const restrictedResource = await system.security.createRestrictedResource(adminToken);
            await expect(system.security.accessResource(restrictedResource.id, userToken)).rejects.toThrow('Forbidden');
        });
    });
    describe('Input Validation & Sanitization', () => {
        it('should properly validate and sanitize inputs', async () => {
            const token = await system.security.loginAsUser();
            // Test XSS prevention
            const maliciousInput = '<script>alert("xss")</script>';
            const sanitizedResult = await system.security.processUserInput(maliciousInput, token);
            expect(sanitizedResult.output).not.toContain('<script>');
            // Test SQL injection prevention
            const sqlInjection = "'; DROP TABLE beliefs; --";
            await expect(system.security.processQuery(sqlInjection, token)).rejects.toThrow('Invalid input');
            // Test input length limits
            const tooLongInput = 'a'.repeat(10000);
            await expect(system.security.processUserInput(tooLongInput, token)).rejects.toThrow('Input too long');
        });
    });
    describe('Rate Limiting', () => {
        it('should enforce rate limits', async () => {
            const token = await system.security.loginAsUser();
            const requests = Array(100).fill(null);
            // Test rapid requests
            const results = await Promise.all(requests.map(() => system.security.makeRequest(token)));
            const rateLimited = results.filter(r => r.status === 429);
            expect(rateLimited.length).toBeGreaterThan(0);
            // Test rate limit reset
            await new Promise(resolve => setTimeout(resolve, 1000));
            const resetResult = await system.security.makeRequest(token);
            expect(resetResult.status).toBe(200);
        });
    });
    describe('Data Protection', () => {
        it('should properly protect sensitive data', async () => {
            const token = await system.security.loginAsUser();
            const sensitiveData = {
                beliefs: testData.beliefs,
                personalInfo: { userId: 'test123', email: 'test@example.com' }
            };
            // Test data encryption
            const encryptedData = await system.security.encryptData(sensitiveData, token);
            expect(encryptedData).not.toContain(sensitiveData.personalInfo.email);
            // Test data access controls
            const protectedData = await system.security.storeProtectedData(sensitiveData, token);
            const accessResult = await system.security.accessProtectedData(protectedData.id, token);
            expect(accessResult.data).toEqual(sensitiveData);
            // Test data masking
            const maskedData = await system.security.getMaskedData(protectedData.id, token);
            expect(maskedData.personalInfo.email).toMatch(/^[*]+@example\.com$/);
        });
    });
    describe('Security Audit Logging', () => {
        it('should maintain comprehensive security audit logs', async () => {
            const token = await system.security.loginAsUser();
            // Perform various actions
            await system.security.accessResource('test-resource', token);
            await system.security.makeRequest(token);
            await system.security.logout(token);
            // Verify audit logs
            const auditLogs = await system.security.getAuditLogs(token);
            expect(auditLogs.length).toBeGreaterThan(2);
            expect(auditLogs[0]).toMatchObject({
                action: expect.any(String),
                timestamp: expect.any(Number),
                userId: expect.any(String),
                success: expect.any(Boolean)
            });
        });
    });
});

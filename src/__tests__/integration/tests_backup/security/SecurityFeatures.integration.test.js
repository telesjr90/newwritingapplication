"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const express_1 = __importDefault(require("express"));
const security_1 = require("../../../middleware/security");
describe('Security Features Integration', () => {
    let app;
    beforeEach(() => {
        app = (0, express_1.default)();
        app.use(express_1.default.json());
        app.use(security_1.securityHeaders);
        app.use(security_1.rateLimiter);
        app.use(security_1.sanitizeRequest);
    });
    describe('Complete Security Flow', () => {
        beforeEach(() => {
            // Setup test endpoint with all security features
            app.post('/api/secure', (req, res) => {
                res.json({ success: true, data: req.body });
            });
        });
        it('handles valid requests correctly', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/secure')
                .send({ data: 'test' })
                .set('Origin', 'http://localhost:3000');
            expect(response.status).toBe(200);
            expect(response.headers).toMatchObject({
                'x-frame-options': 'DENY',
                'content-security-policy': expect.any(String)
            });
        });
        it('blocks malicious requests', async () => {
            const response = await (0, supertest_1.default)(app)
                .post('/api/secure')
                .send({ data: '<script>alert("xss")</script>' })
                .set('Origin', 'http://evil.com');
            expect(response.status).toBe(403);
        });
        it('enforces rate limits across endpoints', async () => {
            const makeRequest = () => (0, supertest_1.default)(app)
                .post('/api/secure')
                .send({ data: 'test' });
            // Make requests up to limit
            for (let i = 0; i < 100; i++) {
                await makeRequest();
            }
            // This should be rate limited
            const response = await makeRequest();
            expect(response.status).toBe(429);
        });
    });
});

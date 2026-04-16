import request from 'supertest';
import express from 'express';
import { 
  rateLimiter,
  securityHeaders,
  sanitizeRequest,
  corsOptions 
} from '../../../middleware/security';
import { securityMonitoring } from '../../../services/securityMonitoring';

describe('Security Features Integration', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use(securityHeaders);
    app.use(rateLimiter);
    app.use(sanitizeRequest);
  });

  describe('Complete Security Flow', () => {
    beforeEach(() => {
      // Setup test endpoint with all security features
      app.post('/api/secure', (req, res) => {
        res.json({ success: true, data: req.body });
      });
    });

    it('handles valid requests correctly', async () => {
      const response = await request(app)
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
      const response = await request(app)
        .post('/api/secure')
        .send({ data: '<script>alert("xss")</script>' })
        .set('Origin', 'http://evil.com');

      expect(response.status).toBe(403);
    });

    it('enforces rate limits across endpoints', async () => {
      const makeRequest = () => request(app)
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
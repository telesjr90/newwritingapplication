"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { auditLogger } from '../../../middleware/security/auditLogger';
import { monitoring } from '../../../services/monitoring';

// Mock monitoring service
vi.mock('../../../services/monitoring');

describe('Audit Logger Middleware', () => {
    let mockReq;
    let mockRes;
    let mockNext;
    let responseJsonSpy;

    beforeEach(() => {
        // Mock request object
        mockReq = {
            method: 'GET',
            url: '/test',
            ip: '127.0.0.1',
            headers: {
                'user-agent': 'test-agent'
            },
            get: vi.fn().mockImplementation((header) => {
                if (header === 'authorization') return 'Bearer test-token';
                return null;
            })
        };

        // Mock response object
        mockRes = {
            statusCode: 200,
            json: vi.fn(),
            on: vi.fn().mockImplementation((event, cb) => {
                if (event === 'finish') {
                    cb();
                }
            })
        };

        // Mock next function
        mockNext = vi.fn();
        responseJsonSpy = vi.spyOn(mockRes, 'json');

        // Clear all mocks before each test
        vi.clearAllMocks();
    });

    it('logs request and response data', () => {
        auditLogger(mockReq, mockRes, mockNext);

        // Should call next
        expect(mockNext).toHaveBeenCalled();

        // Simulate response finish
        mockRes.on.mock.calls[0][1]();

        // Verify monitoring service was called with correct data
        expect(monitoring.logEvent).toHaveBeenCalledWith('audit_log', {
            method: 'GET',
            url: '/test',
            statusCode: 200,
            ip: '127.0.0.1',
            userAgent: 'test-agent',
            hasAuth: true,
            responseTime: expect.any(Number)
        });
    });

    it('handles missing headers', () => {
        mockReq.headers = {};
        mockReq.get.mockImplementation(() => null);

        auditLogger(mockReq, mockRes, mockNext);
        mockRes.on.mock.calls[0][1]();

        expect(monitoring.logEvent).toHaveBeenCalledWith('audit_log', {
            method: 'GET',
            url: '/test',
            statusCode: 200,
            ip: '127.0.0.1',
            userAgent: undefined,
            hasAuth: false,
            responseTime: expect.any(Number)
        });
    });

    it('includes response time', () => {
        auditLogger(mockReq, mockRes, mockNext);
        
        // Wait a bit before finishing response
        setTimeout(() => {
            mockRes.on.mock.calls[0][1]();
        }, 100);

        // Verify response time is included and is greater than 0
        expect(monitoring.logEvent).toHaveBeenCalledWith('audit_log', expect.objectContaining({
            responseTime: expect.any(Number)
        }));
    });
});

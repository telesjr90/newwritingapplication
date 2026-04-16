"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { domainValidation } from '../../../middleware/validation/domainValidation';
import { z } from 'zod';

describe('Domain Validation', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        mockReq = {
            body: {
                name: 'Test Domain',
                type: 'core',
                attributes: {
                    stability: 0.8,
                    complexity: 0.5
                }
            }
        };

        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn()
        };

        mockNext = vi.fn();
    });

    it('validates valid domain data', () => {
        domainValidation(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });

    it('rejects invalid domain type', () => {
        mockReq.body.type = 'invalid';
        domainValidation(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('type')
        }));
    });

    it('validates domain attributes', () => {
        mockReq.body.attributes = {
            stability: 1.2,
            complexity: -0.1
        };

        domainValidation(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('attributes')
        }));
    });

    it('handles missing required fields', () => {
        mockReq.body = {
            type: 'core'
        };

        domainValidation(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('name')
        }));
    });

    it('validates domain relationships', () => {
        mockReq.body.relationships = [
            {
                targetId: 'domain2',
                type: 'depends-on',
                strength: 1.5
            }
        ];

        domainValidation(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('strength')
        }));
    });

    it('accepts valid domain relationships', () => {
        mockReq.body.relationships = [
            {
                targetId: 'domain2',
                type: 'depends-on',
                strength: 0.8
            }
        ];

        domainValidation(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });

    it('validates domain metrics', () => {
        mockReq.body.metrics = {
            coupling: 1.2,
            cohesion: -0.1,
            complexity: 'high'
        };

        domainValidation(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('metrics')
        }));
    });

    it('accepts valid domain metrics', () => {
        mockReq.body.metrics = {
            coupling: 0.7,
            cohesion: 0.8,
            complexity: 0.5
        };

        domainValidation(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });

    it('validates domain tags', () => {
        mockReq.body.tags = ['tag1', 123, 'tag2'];

        domainValidation(mockReq, mockRes, mockNext);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
            error: expect.stringContaining('tags')
        }));
    });

    it('accepts valid domain tags', () => {
        mockReq.body.tags = ['core', 'critical', 'stable'];

        domainValidation(mockReq, mockRes, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });
});

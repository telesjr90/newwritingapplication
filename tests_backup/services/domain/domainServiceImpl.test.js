"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DomainServiceImpl } from '../../../services/domain/domainServiceImpl';
import { monitoring } from '../../../services/monitoring';

// Mock monitoring service
const mockMonitoring = {
    logMetrics: vi.fn(),
    logEvent: vi.fn(),
    getMetrics: vi.fn()
};

vi.mock('../../../services/monitoring', () => ({
    monitoring: mockMonitoring
}));

describe('DomainServiceImpl', () => {
    let domainService;
    const mockDomain = {
        id: 'test-domain',
        name: 'Test Domain',
        type: 'core',
        attributes: {
            stability: 0.8,
            complexity: 0.5
        }
    };

    beforeEach(() => {
        vi.clearAllMocks();
        domainService = new DomainServiceImpl();
    });

    describe('createDomain', () => {
        it('creates a domain successfully', async () => {
            const result = await domainService.createDomain(mockDomain);
            expect(result).toEqual(expect.objectContaining({
                id: mockDomain.id,
                name: mockDomain.name
            }));
            expect(mockMonitoring.logEvent).toHaveBeenCalledWith('domain_created', expect.any(Object));
        });

        it('validates domain input', async () => {
            const invalidDomain = { name: 'Invalid' };
            await expect(domainService.createDomain(invalidDomain)).rejects.toThrow();
        });
    });

    describe('updateDomain', () => {
        it('updates a domain successfully', async () => {
            const updates = { name: 'Updated Domain' };
            const result = await domainService.updateDomain(mockDomain.id, updates);
            expect(result.name).toBe(updates.name);
            expect(mockMonitoring.logEvent).toHaveBeenCalledWith('domain_updated', expect.any(Object));
        });

        it('handles non-existent domain', async () => {
            await expect(domainService.updateDomain('non-existent', {})).rejects.toThrow();
        });
    });

    describe('deleteDomain', () => {
        it('deletes a domain successfully', async () => {
            await domainService.deleteDomain(mockDomain.id);
            expect(mockMonitoring.logEvent).toHaveBeenCalledWith('domain_deleted', expect.any(Object));
        });

        it('handles non-existent domain', async () => {
            await expect(domainService.deleteDomain('non-existent')).rejects.toThrow();
        });
    });

    describe('getDomain', () => {
        it('retrieves a domain successfully', async () => {
            const result = await domainService.getDomain(mockDomain.id);
            expect(result).toEqual(expect.objectContaining({
                id: mockDomain.id,
                name: mockDomain.name
            }));
        });

        it('handles non-existent domain', async () => {
            await expect(domainService.getDomain('non-existent')).rejects.toThrow();
        });
    });

    describe('listDomains', () => {
        it('lists all domains', async () => {
            const result = await domainService.listDomains();
            expect(Array.isArray(result)).toBe(true);
        });

        it('applies filters correctly', async () => {
            const filters = { type: 'core' };
            const result = await domainService.listDomains(filters);
            result.forEach(domain => {
                expect(domain.type).toBe('core');
            });
        });
    });

    describe('analyzeDomain', () => {
        it('performs domain analysis', async () => {
            const result = await domainService.analyzeDomain(mockDomain.id);
            expect(result).toHaveProperty('metrics');
            expect(result).toHaveProperty('recommendations');
            expect(mockMonitoring.logMetrics).toHaveBeenCalledWith('domain_analysis', expect.any(Object));
        });

        it('handles analysis errors', async () => {
            await expect(domainService.analyzeDomain('invalid-id')).rejects.toThrow();
            expect(mockMonitoring.logEvent).toHaveBeenCalledWith('domain_analysis_error', expect.any(Object));
        });
    });
});

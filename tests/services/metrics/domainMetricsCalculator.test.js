"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DomainMetricsCalculator } from '../../../services/metrics/domainMetricsCalculator';
import { monitoring } from '../../../services/monitoring';

vi.mock('../../../services/monitoring');

describe('DomainMetricsCalculator', () => {
    const calculator = DomainMetricsCalculator.getInstance();
    const mockDomains = [
        {
            id: 'domain1',
            name: 'Domain 1',
            type: 'core',
            attributes: { stability: 0.8, complexity: 0.5 },
            metrics: {
                coupling: 0.3,
                cohesion: 0.8,
                maintainability: 0.7
            }
        },
        {
            id: 'domain2',
            name: 'Domain 2',
            type: 'supporting',
            attributes: { stability: 0.6, complexity: 0.3 },
            metrics: {
                coupling: 0.4,
                cohesion: 0.6,
                maintainability: 0.6
            }
        }
    ];

    const mockRelationships = [
        {
            sourceId: 'domain1',
            targetId: 'domain2',
            type: 'dependency',
            strength: 0.8
        }
    ];

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('calculateMetrics', () => {
        it('calculates domain metrics correctly', async () => {
            const metrics = await calculator.calculateMetrics(mockDomains, mockRelationships);
            expect(metrics).toBeDefined();
            expect(metrics.overall).toBeGreaterThan(0);
            expect(metrics.overall).toBeLessThanOrEqual(1);
            expect(metrics.domains).toHaveLength(mockDomains.length);
        });

        it('calculates individual domain metrics', async () => {
            const metrics = await calculator.calculateMetrics(mockDomains, mockRelationships);
            const domain1Metrics = metrics.domains.find(d => d.id === 'domain1');
            expect(domain1Metrics).toBeDefined();
            expect(domain1Metrics?.score).toBeGreaterThan(0);
            expect(domain1Metrics?.score).toBeLessThanOrEqual(1);
        });

        it('considers domain relationships in calculations', async () => {
            const metrics = await calculator.calculateMetrics(mockDomains, mockRelationships);
            const domain1Metrics = metrics.domains.find(d => d.id === 'domain1');
            const domain2Metrics = metrics.domains.find(d => d.id === 'domain2');
            expect(domain1Metrics?.relationships).toBeDefined();
            expect(domain2Metrics?.relationships).toBeDefined();
        });

        it('logs metrics through monitoring service', async () => {
            await calculator.calculateMetrics(mockDomains, mockRelationships);
            expect(monitoring.logMetrics).toHaveBeenCalledWith('domain_metrics', expect.any(Object));
        });

        it('handles empty domain list', async () => {
            const metrics = await calculator.calculateMetrics([], []);
            expect(metrics.overall).toBe(0);
            expect(metrics.domains).toHaveLength(0);
        });

        it('handles missing relationships', async () => {
            const metrics = await calculator.calculateMetrics(mockDomains, []);
            expect(metrics).toBeDefined();
            expect(metrics.overall).toBeGreaterThan(0);
            expect(metrics.domains).toHaveLength(mockDomains.length);
        });

        it('calculates stability metrics', async () => {
            const metrics = await calculator.calculateMetrics(mockDomains, mockRelationships);
            const domain1Metrics = metrics.domains.find(d => d.id === 'domain1');
            expect(domain1Metrics?.stability).toBeDefined();
            expect(domain1Metrics?.stability).toBeGreaterThan(0);
            expect(domain1Metrics?.stability).toBeLessThanOrEqual(1);
        });

        it('calculates complexity metrics', async () => {
            const metrics = await calculator.calculateMetrics(mockDomains, mockRelationships);
            const domain1Metrics = metrics.domains.find(d => d.id === 'domain1');
            expect(domain1Metrics?.complexity).toBeDefined();
            expect(domain1Metrics?.complexity).toBeGreaterThan(0);
            expect(domain1Metrics?.complexity).toBeLessThanOrEqual(1);
        });
    });
});

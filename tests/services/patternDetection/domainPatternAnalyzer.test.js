"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DomainPatternAnalyzer } from '../../../services/patternDetection/domainPatternAnalyzer';
import { monitoring } from '../../../services/monitoring';

vi.mock('../../../services/monitoring');

describe('DomainPatternAnalyzer', () => {
    const analyzer = DomainPatternAnalyzer.getInstance();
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
        },
        {
            id: 'domain3',
            name: 'Domain 3',
            type: 'utility',
            attributes: { stability: 0.4, complexity: 0.7 },
            metrics: {
                coupling: 0.5,
                cohesion: 0.5,
                maintainability: 0.5
            }
        }
    ];

    const mockRelationships = [
        {
            sourceId: 'domain1',
            targetId: 'domain2',
            type: 'dependency',
            strength: 0.8
        },
        {
            sourceId: 'domain2',
            targetId: 'domain3',
            type: 'dependency',
            strength: 0.6
        },
        {
            sourceId: 'domain3',
            targetId: 'domain1',
            type: 'dependency',
            strength: 0.7
        }
    ];

    const hubRelationships = [
        { sourceId: 'domain1', targetId: 'domain2', type: 'dependency', strength: 0.8 },
        { sourceId: 'domain1', targetId: 'domain3', type: 'dependency', strength: 0.7 },
        { sourceId: 'domain2', targetId: 'domain1', type: 'dependency', strength: 0.6 },
        { sourceId: 'domain3', targetId: 'domain1', type: 'dependency', strength: 0.9 }
    ];

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('analyzePatterns', () => {
        it('detects cyclic dependencies', async () => {
            const patterns = await analyzer.analyzePatterns(mockDomains, mockRelationships);
            const cyclicPattern = patterns.find(p => p.type === 'cyclic_dependency');
            expect(cyclicPattern).toBeDefined();
            expect(cyclicPattern?.affected_domains).toContain('domain1');
            expect(cyclicPattern?.affected_domains).toContain('domain2');
            expect(cyclicPattern?.affected_domains).toContain('domain3');
        });

        it('detects hub patterns', async () => {
            const patterns = await analyzer.analyzePatterns(mockDomains, hubRelationships);
            const hubPattern = patterns.find(p => p.type === 'hub');
            expect(hubPattern).toBeDefined();
            expect(hubPattern?.affected_domains).toContain('domain1');
        });

        it('detects unstable dependencies', async () => {
            const patterns = await analyzer.analyzePatterns(mockDomains, mockRelationships);
            const unstablePattern = patterns.find(p => p.type === 'unstable_dependencies');
            expect(unstablePattern).toBeDefined();
            expect(unstablePattern?.affected_domains).toContain('domain2');
            expect(unstablePattern?.affected_domains).toContain('domain3');
        });

        it('logs events through monitoring service', async () => {
            await analyzer.analyzePatterns(mockDomains, mockRelationships);
            expect(monitoring.logEvent).toHaveBeenCalledWith('pattern_detection_complete', expect.objectContaining({
                totalPatterns: expect.any(Number),
                types: expect.any(Object)
            }));
        });

        it('handles errors gracefully', async () => {
            const invalidDomains = [{ id: 'invalid' }];
            await expect(analyzer.analyzePatterns(invalidDomains, mockRelationships))
                .rejects
                .toThrow();
            expect(monitoring.logEvent).toHaveBeenCalledWith('pattern_detection_error', expect.any(Object));
        });
    });
});

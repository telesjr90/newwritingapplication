"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
describe('Impact Types', () => {
    describe('Impact', () => {
        it('validates impact structure', () => {
            const impact = {
                id: '1',
                name: 'Test Impact',
                description: 'Test description',
                category: 'test',
                magnitude: 0.8,
                confidence: 0.9,
                effects: [],
                timeframe: {
                    start: new Date('2024-01-01'),
                    end: new Date('2024-12-31'),
                    duration: 365
                },
                status: 'active'
            };
            expect(impact).toMatchObject({
                id: expect.any(String),
                name: expect.any(String),
                magnitude: expect.any(Number),
                status: expect.stringMatching(/^(potential|active|resolved|mitigated)$/)
            });
        });
    });
    describe('ImpactEffect', () => {
        it('validates effect structure', () => {
            const effect = {
                id: '1',
                description: 'Test effect',
                type: 'direct',
                severity: 0.7,
                likelihood: 0.8,
                scope: ['area1', 'area2'],
                indicators: []
            };
            expect(effect.type).toMatch(/^(direct|indirect|cumulative)$/);
            expect(effect.severity).toBeGreaterThanOrEqual(0);
            expect(effect.severity).toBeLessThanOrEqual(1);
        });
    });
    describe('ImpactIndicator', () => {
        it('validates indicator structure', () => {
            const indicator = {
                id: '1',
                name: 'Test Indicator',
                value: 42,
                unit: 'units',
                trend: 'increasing',
                threshold: {
                    min: 0,
                    max: 100,
                    target: 50
                }
            };
            expect(indicator.trend).toMatch(/^(increasing|decreasing|stable)$/);
            expect(indicator.threshold?.target).toBeDefined();
            expect(indicator.threshold?.min).toBeLessThanOrEqual(indicator.threshold?.target);
            expect(indicator.threshold?.max).toBeGreaterThanOrEqual(indicator.threshold?.target);
        });
    });
    describe('ImpactConnection', () => {
        it('validates connection structure', () => {
            const connection = {
                sourceId: '1',
                targetId: '2',
                type: 'causes',
                strength: 0.8,
                description: 'Test connection'
            };
            expect(connection.type).toMatch(/^(causes|influences|mitigates|amplifies)$/);
            expect(connection.strength).toBeGreaterThanOrEqual(0);
            expect(connection.strength).toBeLessThanOrEqual(1);
        });
    });
    describe('ImpactMetric', () => {
        it('validates metric structure', () => {
            const metric = {
                id: '1',
                name: 'Test Metric',
                category: 'test',
                value: 42,
                baseline: 40,
                target: 45,
                trend: 'improving',
                confidence: 0.9,
                lastUpdated: new Date()
            };
            expect(metric.trend).toMatch(/^(improving|deteriorating|stable)$/);
            expect(metric.confidence).toBeGreaterThanOrEqual(0);
            expect(metric.confidence).toBeLessThanOrEqual(1);
            expect(metric.lastUpdated).toBeInstanceOf(Date);
        });
    });
    describe('ImpactTimelineEvent', () => {
        it('validates timeline event structure', () => {
            const event = {
                id: '1',
                impactId: '2',
                date: new Date(),
                type: 'onset',
                description: 'Test event',
                magnitude: 0.7,
                indicators: [
                    { id: '1', value: 42, change: 2 }
                ]
            };
            expect(event.type).toMatch(/^(onset|peak|milestone|mitigation|resolution)$/);
            expect(event.magnitude).toBeGreaterThanOrEqual(0);
            expect(event.magnitude).toBeLessThanOrEqual(1);
        });
    });
    describe('ImpactAnalysis', () => {
        it('validates analysis structure', () => {
            const analysis = {
                impacts: [],
                connections: [],
                metrics: [],
                timeline: [],
                metadata: {
                    timestamp: Date.now(),
                    confidence: 0.9,
                    coverage: {
                        categories: ['cat1', 'cat2'],
                        timeframe: {
                            start: new Date('2024-01-01'),
                            end: new Date('2024-12-31')
                        }
                    },
                    summary: {
                        totalImpacts: 0,
                        criticalImpacts: 0,
                        mitigatedImpacts: 0,
                        averageConfidence: 0.9
                    }
                }
            };
            expect(analysis.metadata.confidence).toBeGreaterThanOrEqual(0);
            expect(analysis.metadata.confidence).toBeLessThanOrEqual(1);
            expect(analysis.metadata.coverage.timeframe.start).toBeInstanceOf(Date);
            expect(analysis.metadata.coverage.timeframe.end).toBeInstanceOf(Date);
        });
    });
    describe('Impact Analysis Options', () => {
        it('validates filter options', () => {
            const filter = {
                categories: ['cat1', 'cat2'],
                timeframe: 'short-term',
                severity: 'high',
                status: 'active',
                minConfidence: 0.8,
                minMagnitude: 0.7
            };
            expect(filter.timeframe).toMatch(/^(short-term|medium-term|long-term)$/);
            expect(filter.severity).toMatch(/^(low|medium|high|critical)$/);
            expect(filter.status).toMatch(/^(potential|active|resolved|mitigated)$/);
        });
        it('validates sort options', () => {
            const sort = {
                field: 'magnitude',
                direction: 'desc'
            };
            expect(sort.direction).toMatch(/^(asc|desc)$/);
        });
        it('validates analysis options', () => {
            const options = {
                filters: {
                    categories: ['cat1'],
                    severity: 'high'
                },
                sort: {
                    field: 'magnitude',
                    direction: 'desc'
                },
                groupBy: 'category',
                includeMetrics: true,
                includeTimeline: true,
                timeframeStart: new Date(),
                timeframeEnd: new Date()
            };
            expect(options.timeframeStart).toBeInstanceOf(Date);
            expect(options.timeframeEnd).toBeInstanceOf(Date);
            expect(options.groupBy).toBeDefined();
        });
    });
    describe('ImpactTrend', () => {
        it('validates trend structure', () => {
            const trend = {
                category: 'test',
                values: [
                    {
                        date: new Date(),
                        value: 42,
                        confidence: 0.9
                    }
                ],
                trend: 'increasing',
                seasonality: {
                    pattern: 'monthly',
                    strength: 0.8
                }
            };
            expect(trend.trend).toMatch(/^(increasing|decreasing|stable)$/);
            expect(trend.seasonality?.pattern).toMatch(/^(none|daily|weekly|monthly|yearly)$/);
        });
    });
    describe('ImpactReport', () => {
        it('validates report structure', () => {
            const report = {
                summary: {
                    totalImpacts: 10,
                    byCategory: { cat1: 5, cat2: 5 },
                    byStatus: {
                        potential: 2,
                        active: 3,
                        resolved: 3,
                        mitigated: 2
                    },
                    bySeverity: {
                        low: 2,
                        medium: 3,
                        high: 3,
                        critical: 2
                    }
                },
                trends: [],
                recommendations: [
                    {
                        id: '1',
                        description: 'Test recommendation',
                        priority: 'high',
                        relatedImpacts: ['1', '2'],
                        expectedBenefits: ['benefit1'],
                        effort: 'medium'
                    }
                ],
                risks: [
                    {
                        id: '1',
                        description: 'Test risk',
                        likelihood: 0.7,
                        severity: 0.8,
                        mitigationStrategies: ['strategy1']
                    }
                ]
            };
            expect(report.summary.totalImpacts).toBe(Object.values(report.summary.byStatus).reduce((a, b) => a + b, 0));
            expect(report.recommendations[0].priority).toMatch(/^(low|medium|high)$/);
            expect(report.risks[0].likelihood).toBeGreaterThanOrEqual(0);
            expect(report.risks[0].likelihood).toBeLessThanOrEqual(1);
        });
    });
});

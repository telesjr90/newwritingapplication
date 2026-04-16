"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const panel_processor_1 = require("../panel-processor");
const errors_1 = require("../../errors");
describe('TemplatePanelProcessor', () => {
    let processor;
    beforeEach(() => {
        processor = new panel_processor_1.TemplatePanelProcessor();
    });
    describe('Single Panel Processing', () => {
        it('processes basic panel properties correctly', async () => {
            const panel = {
                id: 'test-panel',
                type: 'graph',
                title: '${service} Metrics',
                config: {
                    metrics: ['${metric}'],
                    threshold: 100
                }
            };
            const values = {
                service: 'test-service',
                metric: 'cpu'
            };
            const [processed] = await processor.processPanel(panel, values);
            expect(processed).toMatchObject({
                title: 'test-service Metrics',
                config: {
                    metrics: ['cpu'],
                    threshold: 100
                }
            });
        });
        it('handles nested interpolation in config', async () => {
            const panel = {
                id: 'test-panel',
                type: 'graph',
                title: 'Test Panel',
                config: {
                    query: {
                        metrics: {
                            name: '${metric}',
                            threshold: '${thresholds.${metric}}'
                        }
                    }
                }
            };
            const values = {
                metric: 'cpu',
                thresholds: {
                    cpu: 80
                }
            };
            const [processed] = await processor.processPanel(panel, values);
            expect(processed.config.query.metrics).toEqual({
                name: 'cpu',
                threshold: '80'
            });
        });
    });
    describe('Repeated Panel Processing', () => {
        it('generates correct number of repeated panels', async () => {
            const panel = {
                id: 'test-panel',
                type: 'graph',
                title: '${metric} Usage',
                repeat: {
                    variable: 'metrics',
                    direction: 'h',
                    maxPerRow: 2
                },
                gridPos: { x: 0, y: 0, w: 12, h: 8 }
            };
            const values = {
                metrics: ['cpu', 'memory', 'disk']
            };
            const processed = await processor.processPanel(panel, values);
            expect(processed).toHaveLength(3);
            expect(processed[0].title).toBe('cpu Usage');
            expect(processed[1].title).toBe('memory Usage');
            expect(processed[2].title).toBe('disk Usage');
            // Check grid positions
            expect(processed[0].gridPos).toEqual({ x: 0, y: 0, w: 12, h: 8 });
            expect(processed[1].gridPos).toEqual({ x: 12, y: 0, w: 12, h: 8 });
            expect(processed[2].gridPos).toEqual({ x: 0, y: 8, w: 12, h: 8 });
        });
    });
    describe('Validation', () => {
        it('validates graph panel requirements', async () => {
            const panel = {
                id: 'test-panel',
                type: 'graph',
                title: 'Test Graph',
                config: {} // Missing required metrics
            };
            await expect(processor.processPanel(panel, {}))
                .rejects
                .toThrow(errors_1.PanelValidationError);
        });
    });
});

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const template_processor_1 = require("../processing/template-processor");
const errors_1 = require("../errors");
describe('TemplateProcessor', () => {
    let processor;
    beforeEach(() => {
        processor = new template_processor_1.TemplateProcessor();
    });
    describe('Variable Processing', () => {
        it('should process basic variables correctly', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'service',
                        type: 'string',
                        required: true
                    },
                    {
                        name: 'threshold',
                        type: 'number',
                        default: 80
                    }
                ],
                panels: []
            };
            const values = {
                service: 'test-service'
            };
            const result = await processor.process(template, values);
            expect(result.variables).toEqual({
                service: 'test-service',
                threshold: 80
            });
        });
        it('should handle nested variable interpolation', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'env',
                        type: 'string',
                        required: true
                    },
                    {
                        name: 'service',
                        type: 'string',
                        transform: '${env}-service'
                    }
                ],
                panels: []
            };
            const values = {
                env: 'prod'
            };
            const result = await processor.process(template, values);
            expect(result.variables).toEqual({
                env: 'prod',
                service: 'prod-service'
            });
        });
        it('should validate required variables', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'required_var',
                        type: 'string',
                        required: true
                    }
                ],
                panels: []
            };
            await expect(processor.process(template, {}))
                .rejects
                .toThrow(errors_1.ValidationError);
        });
    });
    describe('Panel Processing', () => {
        it('should process panel configurations correctly', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'metric',
                        type: 'string',
                        required: true
                    }
                ],
                panels: [
                    {
                        id: 'panel-1',
                        type: 'graph',
                        title: '${metric} Usage',
                        config: {
                            query: 'metric.${metric}.value'
                        }
                    }
                ]
            };
            const values = {
                metric: 'cpu'
            };
            const result = await processor.process(template, values);
            expect(result.panels[0]).toMatchObject({
                title: 'cpu Usage',
                config: {
                    query: 'metric.cpu.value'
                }
            });
        });
        it('should handle panel repetition', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'metrics',
                        type: 'array',
                        default: ['cpu', 'memory']
                    }
                ],
                panels: [
                    {
                        id: 'panel-1',
                        type: 'graph',
                        title: '${metric} Usage',
                        repeat: {
                            variable: 'metrics',
                            direction: 'h'
                        }
                    }
                ]
            };
            const result = await processor.process(template, {});
            expect(result.panels).toHaveLength(2);
            expect(result.panels[0].title).toBe('cpu Usage');
            expect(result.panels[1].title).toBe('memory Usage');
        });
    });
    describe('Transformation Processing', () => {
        it('should apply panel transformations in order', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [],
                panels: [
                    {
                        id: 'panel-1',
                        type: 'graph',
                        transformations: [
                            {
                                type: 'filter',
                                config: { field: 'value', operator: '>', value: 0 }
                            },
                            {
                                type: 'aggregate',
                                config: { type: 'sum' }
                            }
                        ]
                    }
                ]
            };
            const result = await processor.process(template, {});
            expect(result.panels[0].transformations).toHaveLength(2);
            expect(result.panels[0].transformations[0].type).toBe('filter');
            expect(result.panels[0].transformations[1].type).toBe('aggregate');
        });
    });
    describe('Error Handling', () => {
        it('should handle circular variable dependencies', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'var1',
                        type: 'string',
                        transform: '${var2}'
                    },
                    {
                        name: 'var2',
                        type: 'string',
                        transform: '${var1}'
                    }
                ],
                panels: []
            };
            await expect(processor.process(template, {}))
                .rejects
                .toThrow(errors_1.ProcessingError);
        });
        it('should validate panel configurations', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [],
                panels: [
                    {
                        id: 'panel-1',
                        type: 'graph',
                        config: {
                        // Missing required fields
                        }
                    }
                ]
            };
            await expect(processor.process(template, {}))
                .rejects
                .toThrow(errors_1.ValidationError);
        });
    });
    describe('Options Handling', () => {
        it('should respect validateOnly option', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [
                    {
                        name: 'test',
                        type: 'string',
                        required: true
                    }
                ],
                panels: []
            };
            const result = await processor.process(template, { test: 'value' }, { validateOnly: true });
            expect(result.panels).toHaveLength(0);
            expect(result.validated).toBe(true);
        });
        it('should preserve metadata when specified', async () => {
            const template = {
                id: 'test-template',
                version: '1.0.0',
                variables: [],
                panels: [],
                metadata: {
                    created: new Date(),
                    author: 'test'
                }
            };
            const result = await processor.process(template, {}, { preserveMetadata: true });
            expect(result.metadata).toEqual(template.metadata);
        });
    });
});

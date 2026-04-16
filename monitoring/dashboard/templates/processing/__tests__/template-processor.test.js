"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const template_processor_1 = require("../template-processor");
const errors_1 = require("../../errors");
describe('TemplateProcessor', () => {
    let processor;
    beforeEach(() => {
        processor = new template_processor_1.TemplateProcessor();
    });
    it('processes a complete template successfully', async () => {
        const template = {
            id: 'test-template',
            version: '1.0.0',
            metadata: {
                name: 'Test Template',
                description: 'A test template',
                created: new Date(),
                updated: new Date()
            },
            variables: [
                {
                    name: 'service',
                    type: 'string',
                    required: true
                },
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
                    title: '${service} Metrics',
                    gridPos: { x: 0, y: 0, w: 12, h: 8 },
                    config: {
                        metrics: '${metrics}'
                    }
                }
            ],
            layout: {
                type: 'grid'
            }
        };
        const result = await processor.process(template, {
            service: 'test-service'
        });
        expect(result).toMatchObject({
            id: template.id,
            version: template.version,
            variables: {
                service: 'test-service',
                metrics: ['cpu', 'memory']
            },
            panels: [
                {
                    id: 'panel-1',
                    title: 'test-service Metrics',
                    config: {
                        metrics: ['cpu', 'memory']
                    }
                }
            ]
        });
    });
    it('handles validation errors correctly', async () => {
        const template = {
        // Missing required fields
        };
        await expect(processor.process(template, {}))
            .rejects
            .toThrow(errors_1.ProcessingError);
    });
    it('respects processing options', async () => {
        const template = {
        // ... template definition ...
        };
        const result = await processor.process(template, {}, {
            validateOnly: true,
            preserveMetadata: true
        });
        expect(result.metadata).toEqual(template.metadata);
        expect(result.panels).toHaveLength(0);
    });
});

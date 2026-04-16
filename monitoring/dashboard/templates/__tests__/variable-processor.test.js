"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const variable_processor_1 = require("../processing/variable-processor");
const errors_1 = require("../errors");
describe('TemplateVariableProcessor', () => {
    let processor;
    beforeEach(() => {
        processor = new variable_processor_1.TemplateVariableProcessor();
    });
    describe('Value Processing', () => {
        it('should process string variables correctly', async () => {
            const variable = {
                name: 'test',
                type: 'string',
                required: true
            };
            const result = await processor.processValue('test-value', variable);
            expect(result).toBe('test-value');
        });
        it('should process number variables correctly', async () => {
            const variable = {
                name: 'test',
                type: 'number',
                required: true
            };
            const result = await processor.processValue(42, variable);
            expect(result).toBe(42);
        });
        it('should handle array variables', async () => {
            const variable = {
                name: 'test',
                type: 'array',
                itemType: 'string'
            };
            const result = await processor.processValue(['a', 'b', 'c'], variable);
            expect(result).toEqual(['a', 'b', 'c']);
        });
    });
    describe('Validation', () => {
        it('should validate required fields', async () => {
            const variable = {
                name: 'test',
                type: 'string',
                required: true
            };
            await expect(processor.processValue(undefined, variable))
                .rejects
                .toThrow(errors_1.ValidationError);
        });
        it('should validate type constraints', async () => {
            const variable = {
                name: 'test',
                type: 'number',
                validation: {
                    min: 0,
                    max: 100
                }
            };
            await expect(processor.processValue(150, variable))
                .rejects
                .toThrow(errors_1.ValidationError);
        });
        it('should validate string patterns', async () => {
            const variable = {
                name: 'test',
                type: 'string',
                validation: {
                    pattern: '^[a-z]+$'
                }
            };
            await expect(processor.processValue('123', variable))
                .rejects
                .toThrow(errors_1.ValidationError);
        });
    });
    describe('Transformations', () => {
        it('should apply variable transformations', async () => {
            const variable = {
                name: 'test',
                type: 'string',
                transform: '${value}-suffix'
            };
            const result = await processor.processValue('prefix', variable);
            expect(result).toBe('prefix-suffix');
        });
        it('should handle nested transformations', async () => {
            const variables = [
                {
                    name: 'base',
                    type: 'string',
                    required: true
                },
                {
                    name: 'derived',
                    type: 'string',
                    transform: '${base}-derived'
                },
                {
                    name: 'final',
                    type: 'string',
                    transform: '${derived}-final'
                }
            ];
            const values = {
                base: 'test'
            };
            const result = await processor.processValues(variables, values);
            expect(result.final).toBe('test-derived-final');
        });
    });
    describe('Default Values', () => {
        it('should use default values when provided', async () => {
            const variable = {
                name: 'test',
                type: 'string',
                default: 'default-value'
            };
            const result = await processor.processValue(undefined, variable);
            expect(result).toBe('default-value');
        });
        it('should handle dynamic default values', async () => {
            const variable = {
                name: 'test',
                type: 'string',
                default: '${other}-default'
            };
            const values = {
                other: 'value'
            };
            const result = await processor.processValue(undefined, variable, values);
            expect(result).toBe('value-default');
        });
    });
});

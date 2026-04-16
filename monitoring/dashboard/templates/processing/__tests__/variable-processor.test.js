"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const variable_processor_1 = require("../variable-processor");
const errors_1 = require("../../errors");
describe('TemplateVariableProcessor', () => {
    let processor;
    beforeEach(() => {
        processor = new variable_processor_1.TemplateVariableProcessor();
    });
    it('processes basic variables correctly', async () => {
        const template = {
            variables: [
                {
                    name: 'name',
                    type: 'string',
                    required: true
                },
                {
                    name: 'count',
                    type: 'number',
                    default: 0
                }
            ]
        };
        const result = await processor.process(template, {
            name: 'test',
            count: '42'
        });
        expect(result).toEqual({
            name: 'test',
            count: 42
        });
    });
    it('handles dependencies correctly', async () => {
        const template = {
            variables: [
                {
                    name: 'firstName',
                    type: 'string',
                    required: true
                },
                {
                    name: 'lastName',
                    type: 'string',
                    required: true
                },
                {
                    name: 'fullName',
                    type: 'string',
                    transform: '${firstName} ${lastName}'
                }
            ]
        };
        const result = await processor.process(template, {
            firstName: 'John',
            lastName: 'Doe'
        });
        expect(result).toEqual({
            firstName: 'John',
            lastName: 'Doe',
            fullName: 'John Doe'
        });
    });
    it('throws on circular dependencies', async () => {
        const template = {
            variables: [
                {
                    name: 'a',
                    type: 'string',
                    transform: '${b}'
                },
                {
                    name: 'b',
                    type: 'string',
                    transform: '${a}'
                }
            ]
        };
        await expect(processor.process(template, {}))
            .rejects
            .toThrow(errors_1.ValidationError);
    });
});

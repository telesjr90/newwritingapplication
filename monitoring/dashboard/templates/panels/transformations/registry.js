"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransformationRegistry = void 0;
class TransformationRegistry {
    constructor() {
        this.processors = new Map();
        this.registerDefaultProcessors();
    }
    registerProcessor(type, processor) {
        this.processors.set(type, processor);
    }
    getProcessor(type) {
        const processor = this.processors.get(type);
        if (!processor) {
            throw new Error(`No processor registered for transformation type: ${type}`);
        }
        return processor;
    }
    registerDefaultProcessors() {
        this.registerProcessor('filter', new FilterTransformation());
        this.registerProcessor('groupBy', new GroupByTransformation());
        this.registerProcessor('aggregate', new AggregateTransformation());
        this.registerProcessor('calculate', new CalculateTransformation());
        this.registerProcessor('rename', new RenameTransformation());
    }
}
exports.TransformationRegistry = TransformationRegistry;
// Example transformation processor implementation
class FilterTransformation {
    async processConfig(config, variables) {
        return {
            ...config,
            value: typeof config.value === 'string'
                ? this.interpolateValue(config.value, variables)
                : config.value
        };
    }
    async transform(data, config) {
        const { field, operator, value } = config;
        return data.filter(item => this.evaluateCondition(item[field], operator, value));
    }
    interpolateValue(value, variables) {
        return value.replace(/\${([^}]+)}/g, (_, path) => {
            return path.split('.').reduce((obj, key) => obj?.[key], variables);
        });
    }
    evaluateCondition(fieldValue, operator, value) {
        switch (operator) {
            case 'eq': return fieldValue === value;
            case 'neq': return fieldValue !== value;
            case 'gt': return fieldValue > value;
            case 'gte': return fieldValue >= value;
            case 'lt': return fieldValue < value;
            case 'lte': return fieldValue <= value;
            case 'contains': return String(fieldValue).includes(String(value));
            default: return false;
        }
    }
}

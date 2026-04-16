"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateVariableProcessor = void 0;
const errors_1 = require("../errors");
class TemplateVariableProcessor {
    constructor() {
        this.interpolationRegex = /\${([^}]+)}/g;
    }
    async process(template, values) {
        const context = {
            originalValues: values,
            processedValues: {},
            dependencies: this.buildDependencyGraph(template.variables)
        };
        // Validate no circular dependencies
        this.validateDependencies(context.dependencies);
        // Process variables in dependency order
        const processOrder = this.getProcessingOrder(context.dependencies);
        for (const variableName of processOrder) {
            const variable = template.variables.find(v => v.name === variableName);
            if (!variable)
                continue;
            context.processedValues[variableName] = await this.processVariable(variable, values[variableName], context);
        }
        return context.processedValues;
    }
    async processVariable(variable, value, context) {
        // Handle undefined values
        if (value === undefined) {
            if (variable.required && variable.default === undefined) {
                throw new errors_1.ValidationError(`Required variable ${variable.name} is missing`);
            }
            value = variable.default;
        }
        // Process based on variable type
        const processed = await this.processValueByType(value, variable.type);
        // Apply variable-specific transformations
        if (variable.transform) {
            return this.applyTransformation(processed, variable.transform, context);
        }
        return processed;
    }
    async processValueByType(value, type) {
        switch (type) {
            case 'string':
                return String(value);
            case 'number':
                const num = Number(value);
                if (isNaN(num)) {
                    throw new errors_1.ValidationError(`Cannot convert ${value} to number`);
                }
                return num;
            case 'boolean':
                if (typeof value === 'string') {
                    return ['true', '1', 'yes'].includes(value.toLowerCase());
                }
                return Boolean(value);
            case 'array':
                if (!Array.isArray(value)) {
                    return [value];
                }
                return value;
            case 'object':
                if (typeof value !== 'object') {
                    throw new errors_1.ValidationError(`Expected object, got ${typeof value}`);
                }
                return value;
            case 'datetime':
                const date = new Date(value);
                if (isNaN(date.getTime())) {
                    throw new errors_1.ValidationError(`Invalid date value: ${value}`);
                }
                return date;
            default:
                return value;
        }
    }
    async applyTransformation(value, transform, context) {
        if (typeof transform === 'function') {
            return transform(value, context.processedValues);
        }
        if (typeof transform === 'string') {
            return this.interpolateString(transform, {
                value,
                ...context.processedValues
            });
        }
        return value;
    }
    buildDependencyGraph(variables) {
        const dependencies = new Map();
        for (const variable of variables) {
            const deps = new Set();
            // Check for dependencies in default values
            if (typeof variable.default === 'string') {
                this.extractDependencies(variable.default, deps);
            }
            // Check for dependencies in transformations
            if (typeof variable.transform === 'string') {
                this.extractDependencies(variable.transform, deps);
            }
            // Add explicit dependencies
            if (variable.dependencies) {
                for (const dep of Object.values(variable.dependencies)) {
                    deps.add(dep.field);
                }
            }
            dependencies.set(variable.name, deps);
        }
        return dependencies;
    }
    extractDependencies(text, deps) {
        const matches = text.matchAll(this.interpolationRegex);
        for (const match of matches) {
            const [, variable] = match;
            deps.add(variable.split('.')[0]);
        }
    }
    validateDependencies(dependencies) {
        const visited = new Set();
        const recursionStack = new Set();
        const checkCycles = (variable) => {
            if (recursionStack.has(variable)) {
                throw new errors_1.ValidationError(`Circular dependency detected involving ${variable}`);
            }
            if (visited.has(variable))
                return;
            visited.add(variable);
            recursionStack.add(variable);
            for (const dep of dependencies.get(variable) || []) {
                checkCycles(dep);
            }
            recursionStack.delete(variable);
        };
        for (const variable of dependencies.keys()) {
            checkCycles(variable);
        }
    }
    getProcessingOrder(dependencies) {
        const order = [];
        const visited = new Set();
        const visit = (variable) => {
            if (visited.has(variable))
                return;
            visited.add(variable);
            for (const dep of dependencies.get(variable) || []) {
                visit(dep);
            }
            order.push(variable);
        };
        for (const variable of dependencies.keys()) {
            visit(variable);
        }
        return order;
    }
    interpolateString(template, values) {
        return template.replace(this.interpolationRegex, (_, path) => {
            const value = path.split('.').reduce((obj, key) => obj?.[key], values);
            return value !== undefined ? String(value) : '';
        });
    }
}
exports.TemplateVariableProcessor = TemplateVariableProcessor;

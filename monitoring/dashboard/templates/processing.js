"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VariableProcessor = void 0;
class VariableProcessor {
    constructor() {
        this.interpolationRegex = /\${([^}]+)}/g;
    }
    async processTemplate(template, values) {
        // First validate all variables have required values
        await this.validateVariableValues(template.variables, values);
        // Process all variables with their values
        const processedValues = await this.processVariables(template.variables, values);
        return {
            id: template.id,
            version: template.version,
            metadata: await this.processMetadata(template.metadata, processedValues),
            panels: await this.processPanels(template.panels, processedValues),
            layout: await this.processLayout(template.layout, processedValues),
            variables: processedValues
        };
    }
    async validateVariableValues(variables, values) {
        const errors = [];
        for (const variable of variables) {
            const value = values[variable.name];
            // Check required variables
            if (variable.required && value === undefined && variable.default === undefined) {
                errors.push(`Missing required variable: ${variable.name}`);
                continue;
            }
            // Skip validation if no value provided and not required
            if (value === undefined)
                continue;
            // Validate value against variable constraints
            if (variable.validation) {
                const validationResult = await this.validateValue(value, variable.validation);
                if (!validationResult.isValid) {
                    errors.push(`Invalid value for ${variable.name}: ${validationResult.errors.join(', ')}`);
                }
            }
            // Check dependencies
            if (variable.dependencies) {
                const dependencyResult = this.validateDependencies(value, variable.dependencies, values);
                if (!dependencyResult.isValid) {
                    errors.push(`Dependency validation failed for ${variable.name}: ${dependencyResult.errors.join(', ')}`);
                }
            }
        }
        if (errors.length > 0) {
            throw new TemplateValidationError(errors);
        }
    }
    async validateValue(value, validation) {
        const errors = [];
        // Pattern validation for strings
        if (validation.pattern && typeof value === 'string') {
            const regex = new RegExp(validation.pattern);
            if (!regex.test(value)) {
                errors.push(`Value does not match pattern: ${validation.pattern}`);
            }
        }
        // Numeric range validation
        if (typeof value === 'number') {
            if (validation.min !== undefined && value < validation.min) {
                errors.push(`Value must be greater than or equal to ${validation.min}`);
            }
            if (validation.max !== undefined && value > validation.max) {
                errors.push(`Value must be less than or equal to ${validation.max}`);
            }
        }
        // Options validation for select/multi-select
        if (validation.options) {
            const values = Array.isArray(value) ? value : [value];
            for (const val of values) {
                if (!validation.options.includes(val)) {
                    errors.push(`Invalid option: ${val}`);
                }
            }
        }
        // Custom validation
        if (validation.custom) {
            try {
                const isValid = await validation.custom(value);
                if (!isValid) {
                    errors.push('Custom validation failed');
                }
            }
            catch (error) {
                errors.push(`Custom validation error: ${error.message}`);
            }
        }
        return {
            isValid: errors.length === 0,
            errors
        };
    }
    validateDependencies(value, dependencies, values) {
        const errors = [];
        for (const [depName, dep] of Object.entries(dependencies)) {
            const depValue = values[dep.field];
            if (!dep.condition(depValue)) {
                errors.push(`Dependency condition not met for ${depName}`);
            }
        }
        return {
            isValid: errors.length === 0,
            errors
        };
    }
    interpolateString(text, values) {
        return text.replace(this.interpolationRegex, (match, variable) => {
            const value = get(values, variable);
            return value !== undefined ? String(value) : match;
        });
    }
    async processVariables(variables, values) {
        const processed = {};
        for (const variable of variables) {
            const rawValue = values[variable.name] ?? variable.default;
            if (rawValue !== undefined) {
                processed[variable.name] = await this.processVariableValue(rawValue, variable);
            }
        }
        return processed;
    }
    async processVariableValue(value, variable) {
        switch (variable.type) {
            case 'string':
                return String(value);
            case 'number':
                return Number(value);
            case 'boolean':
                return Boolean(value);
            case 'select':
                return this.processSelectValue(value, variable);
            case 'multi-select':
                return this.processMultiSelectValue(value, variable);
            default:
                return value;
        }
    }
}
exports.VariableProcessor = VariableProcessor;

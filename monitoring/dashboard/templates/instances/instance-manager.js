"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstanceManager = void 0;
const template_processor_1 = require("../processing/template-processor");
const errors_1 = require("../errors");
class InstanceManager {
    constructor(templateStore, instanceStore) {
        this.processor = new template_processor_1.TemplateProcessor();
        this.templateStore = templateStore;
        this.instanceStore = instanceStore;
    }
    async createInstance(templateId, values, options = {}, userId) {
        // Fetch and validate template
        const template = await this.templateStore.getTemplate(templateId);
        if (!template) {
            throw new errors_1.ValidationError(`Template not found: ${templateId}`);
        }
        // Validate instance name uniqueness if provided
        if (options.name) {
            await this.validateInstanceName(options.name);
        }
        try {
            // Process template with provided values
            const processed = await this.processor.process(template, values, {
                validateOnly: options.validateOnly
            });
            // Create instance object
            const instance = {
                id: this.generateInstanceId(template.id),
                templateId: template.id,
                templateVersion: template.version,
                name: options.name || this.generateInstanceName(template, values),
                description: options.description,
                values,
                processed,
                metadata: {
                    created: new Date(),
                    updated: new Date(),
                    createdBy: userId,
                    updatedBy: userId,
                    tags: options.tags,
                    environment: options.environment
                },
                status: this.initializeStatus(processed)
            };
            // Validate complete instance
            await this.validateInstance(instance);
            // Store instance unless dry run
            if (!options.dryRun) {
                await this.instanceStore.saveInstance(instance);
            }
            return instance;
        }
        catch (error) {
            throw this.wrapError(error, templateId, values);
        }
    }
    generateInstanceId(templateId) {
        return `${templateId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    generateInstanceName(template, values) {
        // Generate name based on template and key values
        const baseNames = [
            values.name,
            values.serviceName,
            values.environment,
            template.metadata.name
        ];
        const name = baseNames.find(n => n) || 'unnamed-instance';
        return `${name}-${Date.now()}`;
    }
    async validateInstanceName(name) {
        const existing = await this.instanceStore.findInstanceByName(name);
        if (existing) {
            throw new errors_1.ValidationError(`Instance with name "${name}" already exists`);
        }
    }
    initializeStatus(processed) {
        const validationStatus = {
            isValid: true,
            errors: [],
            lastValidated: new Date()
        };
        return {
            state: 'draft',
            validationStatus
        };
    }
    async validateInstance(instance) {
        const errors = [];
        // Validate required fields
        if (!instance.id)
            errors.push('Instance ID is required');
        if (!instance.templateId)
            errors.push('Template ID is required');
        if (!instance.templateVersion)
            errors.push('Template version is required');
        if (!instance.name)
            errors.push('Instance name is required');
        // Validate values against template
        const template = await this.templateStore.getTemplate(instance.templateId);
        const valueErrors = await this.validateValues(template, instance.values);
        errors.push(...valueErrors);
        if (errors.length > 0) {
            throw new errors_1.ValidationError('Instance validation failed', errors);
        }
    }
    async validateValues(template, values) {
        const errors = [];
        for (const variable of template.variables) {
            const value = values[variable.name];
            // Check required variables
            if (variable.required && value === undefined && variable.default === undefined) {
                errors.push(`Missing required variable: ${variable.name}`);
            }
            // Validate value if present
            if (value !== undefined) {
                try {
                    await this.validateValue(value, variable);
                }
                catch (error) {
                    errors.push(`Invalid value for ${variable.name}: ${error.message}`);
                }
            }
        }
        return errors;
    }
    async validateValue(value, variable) {
        if (!variable.validation)
            return;
        const { validation } = variable;
        // Type validation
        if (validation.type && typeof value !== validation.type) {
            throw new Error(`Expected type ${validation.type}, got ${typeof value}`);
        }
        // Pattern validation for strings
        if (validation.pattern && typeof value === 'string') {
            const regex = new RegExp(validation.pattern);
            if (!regex.test(value)) {
                throw new Error(`Value does not match pattern: ${validation.pattern}`);
            }
        }
        // Range validation for numbers
        if (typeof value === 'number') {
            if (validation.min !== undefined && value < validation.min) {
                throw new Error(`Value must be greater than or equal to ${validation.min}`);
            }
            if (validation.max !== undefined && value > validation.max) {
                throw new Error(`Value must be less than or equal to ${validation.max}`);
            }
        }
        // Custom validation
        if (validation.custom) {
            const isValid = await validation.custom(value);
            if (!isValid) {
                throw new Error('Custom validation failed');
            }
        }
    }
    wrapError(error, templateId, values) {
        if (error instanceof errors_1.ValidationError || error instanceof errors_1.ProcessingError) {
            return error;
        }
        return new errors_1.ProcessingError('Instance creation failed', {
            error,
            templateId,
            values: Object.keys(values)
        });
    }
}
exports.InstanceManager = InstanceManager;

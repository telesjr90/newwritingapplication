"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateProcessor = void 0;
const variable_processor_1 = require("./variable-processor");
const processor_1 = require("../panels/processor");
const validation_1 = require("../validation");
const errors_1 = require("../errors");
class TemplateProcessor {
    constructor() {
        this.variableProcessor = new variable_processor_1.TemplateVariableProcessor();
        this.panelProcessor = new processor_1.PanelProcessor();
        this.validator = new validation_1.TemplateValidator();
    }
    async process(template, values, options = {}) {
        try {
            // Step 1: Initial validation
            await this.validateTemplate(template);
            // Step 2: Process variables
            const processedVariables = await this.processVariables(template, values, options);
            // Stop here if validateOnly is true
            if (options.validateOnly) {
                return this.createProcessedTemplate(template, processedVariables, [], options);
            }
            // Step 3: Process panels with processed variables
            const processedPanels = await this.processPanels(template.panels, processedVariables, options);
            // Step 4: Create processed template
            const processedTemplate = this.createProcessedTemplate(template, processedVariables, processedPanels, options);
            // Step 5: Final validation
            await this.validateProcessedTemplate(processedTemplate);
            return processedTemplate;
        }
        catch (error) {
            throw this.wrapError(error, template, values);
        }
    }
    async validateTemplate(template) {
        const validationResult = await this.validator.validateTemplate(template);
        if (!validationResult.isValid) {
            throw new errors_1.ProcessingError('Template validation failed', {
                errors: validationResult.errors,
                stage: 'initial-validation'
            });
        }
    }
    async processVariables(template, values, options) {
        try {
            const processedVariables = await this.variableProcessor.process(template, {
                ...values,
                ...options.context
            });
            // Validate processed variables
            await this.validator.validateProcessedVariables(template.variables, processedVariables);
            return processedVariables;
        }
        catch (error) {
            throw new errors_1.ProcessingError('Variable processing failed', {
                error,
                stage: 'variable-processing'
            });
        }
    }
    async processPanels(panels, variables, options) {
        try {
            const processedPanels = await Promise.all(panels.map(panel => this.panelProcessor.processPanel(panel, variables)));
            // Handle panel layout and positioning
            return this.layoutPanels(processedPanels);
        }
        catch (error) {
            throw new errors_1.ProcessingError('Panel processing failed', {
                error,
                stage: 'panel-processing'
            });
        }
    }
    layoutPanels(panels) {
        // Sort panels by their grid position
        return panels.sort((a, b) => {
            if (!a.gridPos || !b.gridPos)
                return 0;
            if (a.gridPos.y === b.gridPos.y) {
                return a.gridPos.x - b.gridPos.x;
            }
            return a.gridPos.y - b.gridPos.y;
        });
    }
    createProcessedTemplate(template, variables, panels, options) {
        return {
            id: template.id,
            version: template.version,
            metadata: options.preserveMetadata
                ? template.metadata
                : {
                    ...template.metadata,
                    processed: new Date(),
                    originalId: template.id
                },
            variables,
            panels,
            layout: template.layout,
            config: this.processTemplateConfig(template.config, variables)
        };
    }
    processTemplateConfig(config = {}, variables) {
        return Object.entries(config).reduce((processed, [key, value]) => {
            processed[key] = this.processConfigValue(value, variables);
            return processed;
        }, {});
    }
    processConfigValue(value, variables) {
        if (Array.isArray(value)) {
            return value.map(item => this.processConfigValue(item, variables));
        }
        if (typeof value === 'object' && value !== null) {
            return this.processTemplateConfig(value, variables);
        }
        if (typeof value === 'string') {
            return this.interpolateString(value, variables);
        }
        return value;
    }
    interpolateString(text, variables) {
        return text.replace(/\${([^}]+)}/g, (_, path) => {
            const value = path.split('.').reduce((obj, key) => obj?.[key], variables);
            return value !== undefined ? String(value) : '';
        });
    }
    async validateProcessedTemplate(processed) {
        const validationResult = await this.validator.validateProcessedTemplate(processed);
        if (!validationResult.isValid) {
            throw new errors_1.ProcessingError('Processed template validation failed', {
                errors: validationResult.errors,
                stage: 'final-validation'
            });
        }
    }
    wrapError(error, template, values) {
        if (error instanceof errors_1.ProcessingError) {
            return error;
        }
        return new errors_1.ProcessingError('Template processing failed', {
            error,
            template: {
                id: template.id,
                version: template.version
            },
            variables: Object.keys(values)
        });
    }
}
exports.TemplateProcessor = TemplateProcessor;

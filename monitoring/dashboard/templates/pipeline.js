"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BatchProcessingError = exports.TemplateProcessingError = exports.TemplateProcessingPipeline = void 0;
const processing_1 = require("./processing");
const panels_1 = require("./panels");
const validation_1 = require("./validation");
class TemplateProcessingPipeline {
    constructor(store, dashboardService) {
        this.variableProcessor = new processing_1.VariableProcessor();
        this.panelProcessor = new panels_1.TemplatePanelProcessor();
        this.validator = new validation_1.TemplateValidator();
        this.store = store;
        this.dashboardService = dashboardService;
    }
    async process(template, values, options = {}) {
        try {
            // Step 1: Initial validation
            const validationResult = await this.validator.validateTemplate(template);
            if (!validationResult.isValid) {
                throw new TemplateValidationError(validationResult.errors);
            }
            // Step 2: Process variables
            const processedVariables = await this.variableProcessor.processTemplate(template, values);
            // Stop here if validateOnly is true
            if (options.validateOnly) {
                return processedVariables;
            }
            // Step 3: Process panels with processed variables
            const processedPanels = await Promise.all(template.panels.map(panel => this.panelProcessor.processPanel(panel, processedVariables.variables)));
            // Step 4: Create final processed template
            const processedTemplate = {
                ...processedVariables,
                panels: processedPanels
            };
            // Step 5: Validate processed template
            const finalValidation = await this.validator.validateProcessedTemplate(processedTemplate);
            if (!finalValidation.isValid) {
                throw new TemplateProcessingError(finalValidation.errors);
            }
            // Step 6: Store and create dashboard if not dry run
            if (!options.dryRun) {
                await this.persistProcessedTemplate(processedTemplate, options);
            }
            return processedTemplate;
        }
        catch (error) {
            // Enhance error with processing context
            throw this.enhanceError(error, template, values);
        }
    }
    async persistProcessedTemplate(processed, options) {
        // Store processed template
        await this.store.saveProcessedTemplate(processed);
        // Create or update dashboard
        if (options.preserveState) {
            await this.dashboardService.updatePreservingState(processed);
        }
        else {
            await this.dashboardService.createOrUpdate(processed);
        }
    }
    enhanceError(error, template, values) {
        if (error instanceof TemplateValidationError ||
            error instanceof TemplateProcessingError) {
            return error;
        }
        return new TemplateProcessingError([
            `Unexpected error during template processing: ${error.message}`,
            `Template ID: ${template.id}`,
            `Template Version: ${template.version}`,
            `Variables: ${JSON.stringify(Object.keys(values))}`
        ]);
    }
    // Helper method for batch processing multiple templates
    async batchProcess(templates, valuesByTemplate, options = {}) {
        const results = {};
        const errors = {};
        await Promise.all(templates.map(async (template) => {
            try {
                const values = valuesByTemplate[template.id];
                results[template.id] = await this.process(template, values, options);
            }
            catch (error) {
                errors[template.id] = error;
            }
        }));
        if (Object.keys(errors).length > 0) {
            throw new BatchProcessingError(errors);
        }
        return results;
    }
}
exports.TemplateProcessingPipeline = TemplateProcessingPipeline;
// Error classes
class TemplateProcessingError extends Error {
    constructor(errors) {
        super(errors.join('\n'));
        this.errors = errors;
        this.name = 'TemplateProcessingError';
    }
}
exports.TemplateProcessingError = TemplateProcessingError;
class BatchProcessingError extends Error {
    constructor(errors) {
        super('Batch processing failed');
        this.errors = errors;
        this.name = 'BatchProcessingError';
    }
}
exports.BatchProcessingError = BatchProcessingError;

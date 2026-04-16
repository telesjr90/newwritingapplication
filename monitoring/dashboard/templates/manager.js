"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateManager = void 0;
class TemplateManager {
    constructor() {
        this.validator = new TemplateValidator();
    }
    async createTemplate(definition) {
        // Validate template
        const validationResult = await this.validator.validateTemplate(definition);
        if (!validationResult.isValid) {
            throw new TemplateValidationError(validationResult.errors);
        }
        // Process and store template
        const template = new Template(definition);
        await this.store.saveTemplate(template);
        return template;
    }
    async updateTemplate(id, updates) {
        const existing = await this.store.getTemplate(id);
        if (!existing) {
            throw new TemplateNotFoundError(id);
        }
        const updated = {
            ...existing,
            ...updates,
            metadata: {
                ...existing.metadata,
                updated: new Date()
            }
        };
        // Validate updated template
        const validationResult = await this.validator.validateTemplate(updated);
        if (!validationResult.isValid) {
            throw new TemplateValidationError(validationResult.errors);
        }
        // Store updated template
        await this.store.saveTemplate(updated);
        return updated;
    }
}
exports.TemplateManager = TemplateManager;

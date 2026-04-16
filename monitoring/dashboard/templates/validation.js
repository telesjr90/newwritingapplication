"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateValidator = void 0;
class TemplateValidator {
    async validateTemplate(template) {
        const results = await Promise.all([
            this.validateMetadata(template.metadata),
            this.validateVariables(template.variables),
            this.validatePanels(template.panels),
            this.validateLayout(template.layout)
        ]);
        return {
            isValid: results.every(r => r.isValid),
            errors: results.flatMap(r => r.errors)
        };
    }
    async validateVariables(variables) {
        const errors = [];
        const variableNames = new Set();
        for (const variable of variables) {
            // Check for duplicate names
            if (variableNames.has(variable.name)) {
                errors.push(`Duplicate variable name: ${variable.name}`);
            }
            variableNames.add(variable.name);
            // Validate variable configuration
            if (variable.validation) {
                const validationResult = await this.validateVariableConstraints(variable);
                errors.push(...validationResult.errors);
            }
            // Validate dependencies
            if (variable.dependencies) {
                const dependencyResult = this.validateDependencies(variable, variables);
                errors.push(...dependencyResult.errors);
            }
        }
        return {
            isValid: errors.length === 0,
            errors
        };
    }
    async validatePanels(panels) {
        const errors = [];
        const panelIds = new Set();
        for (const panel of panels) {
            // Check for duplicate IDs
            if (panelIds.has(panel.id)) {
                errors.push(`Duplicate panel ID: ${panel.id}`);
            }
            panelIds.add(panel.id);
            // Validate panel configuration
            const configResult = await this.validatePanelConfig(panel);
            errors.push(...configResult.errors);
            // Validate panel variables
            if (panel.variables) {
                const variableResult = this.validatePanelVariables(panel);
                errors.push(...variableResult.errors);
            }
        }
        return {
            isValid: errors.length === 0,
            errors
        };
    }
}
exports.TemplateValidator = TemplateValidator;

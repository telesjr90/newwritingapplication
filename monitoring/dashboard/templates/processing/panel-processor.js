"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplatePanelProcessor = void 0;
const errors_1 = require("../errors");
const registry_1 = require("../panels/transformations/registry");
class TemplatePanelProcessor {
    constructor() {
        this.interpolationRegex = /\${([^}]+)}/g;
        this.transformationRegistry = new registry_1.TransformationRegistry();
    }
    async processPanel(panel, values, options = {}) {
        try {
            // Handle panel repetition first
            if (panel.repeat) {
                return this.processRepeatedPanel(panel, values, options);
            }
            // Process single panel
            const processedPanel = await this.processSinglePanel(panel, values, options);
            return [processedPanel];
        }
        catch (error) {
            throw new errors_1.PanelValidationError(`Failed to process panel ${panel.id}: ${error.message}`, panel);
        }
    }
    async processSinglePanel(panel, values, options) {
        // Process basic properties
        const processed = {
            ...panel,
            id: options.preserveIds ? panel.id : this.generatePanelId(panel.id),
            title: this.interpolateString(panel.title, values),
            description: panel.description
                ? this.interpolateString(panel.description, values)
                : undefined
        };
        // Process panel configuration
        processed.config = await this.processPanelConfig(panel.config, values);
        // Process datasource if present
        if (panel.datasource) {
            processed.datasource = await this.processDatasource(panel.datasource, values);
        }
        // Process transformations unless skipped
        if (!options.skipTransformations && panel.transformations) {
            processed.transformations = await this.processTransformations(panel.transformations, values);
        }
        // Validate processed panel
        await this.validateProcessedPanel(processed);
        return processed;
    }
    async processRepeatedPanel(panel, values, options) {
        const { variable, direction = 'h', maxPerRow = 4 } = panel.repeat;
        const repeatValues = this.getRepeatValues(variable, values);
        if (!repeatValues || !repeatValues.length) {
            return [await this.processSinglePanel(panel, values, options)];
        }
        return Promise.all(repeatValues.map(async (value, index) => {
            const repeatContext = {
                ...values,
                [variable]: value,
                __repeatIndex: index,
                __repeatValue: value
            };
            const processedPanel = await this.processSinglePanel(panel, repeatContext, options);
            // Calculate grid position for repeated panel
            if (processedPanel.gridPos) {
                processedPanel.gridPos = this.calculateRepeatPosition(processedPanel.gridPos, index, direction, maxPerRow);
            }
            return processedPanel;
        }));
    }
    async processPanelConfig(config, values) {
        if (!config)
            return {};
        const processed = {};
        for (const [key, value] of Object.entries(config)) {
            processed[key] = await this.processConfigValue(value, values);
        }
        return processed;
    }
    async processConfigValue(value, values) {
        if (Array.isArray(value)) {
            return Promise.all(value.map(item => this.processConfigValue(item, values)));
        }
        if (typeof value === 'object' && value !== null) {
            return this.processPanelConfig(value, values);
        }
        if (typeof value === 'string') {
            return this.interpolateString(value, values);
        }
        return value;
    }
    async processDatasource(datasource, values) {
        if (!datasource)
            return undefined;
        return {
            ...datasource,
            uid: this.interpolateString(datasource.uid, values),
            config: await this.processPanelConfig(datasource.config, values)
        };
    }
    async processTransformations(transformations, values) {
        if (!transformations)
            return undefined;
        return Promise.all(transformations.map(async (transform) => {
            const processor = this.transformationRegistry.getProcessor(transform.type);
            const processedConfig = await processor.processConfig(transform.config, values);
            return {
                ...transform,
                config: processedConfig
            };
        }));
    }
    calculateRepeatPosition(basePos, index, direction, maxPerRow) {
        const row = direction === 'v' ? index : Math.floor(index / maxPerRow);
        const col = direction === 'h' ? index % maxPerRow : 0;
        return {
            x: basePos.x + (col * basePos.w),
            y: basePos.y + (row * basePos.h),
            w: basePos.w,
            h: basePos.h
        };
    }
    getRepeatValues(variable, values) {
        const value = this.getNestedValue(values, variable);
        if (!value)
            return [];
        return Array.isArray(value) ? value : [value];
    }
    generatePanelId(baseId) {
        return `${baseId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    interpolateString(text, values) {
        return text.replace(this.interpolationRegex, (match, path) => {
            const value = this.getNestedValue(values, path);
            return value !== undefined ? String(value) : match;
        });
    }
    getNestedValue(obj, path) {
        return path.split('.').reduce((current, part) => current?.[part], obj);
    }
    async validateProcessedPanel(panel) {
        // Add validation logic here based on panel type
        const validator = this.getPanelTypeValidator(panel.type);
        if (validator) {
            await validator(panel);
        }
    }
    getPanelTypeValidator(type) {
        // Add specific validators for different panel types
        const validators = {
            graph: this.validateGraphPanel.bind(this),
            table: this.validateTablePanel.bind(this),
            // Add more validators as needed
        };
        return validators[type];
    }
    async validateGraphPanel(panel) {
        // Add graph-specific validation
        if (!panel.config.metrics && !panel.config.targets) {
            throw new errors_1.PanelValidationError('Graph panel requires metrics or targets', panel);
        }
    }
    async validateTablePanel(panel) {
        // Add table-specific validation
        if (!panel.config.columns) {
            throw new errors_1.PanelValidationError('Table panel requires columns configuration', panel);
        }
    }
}
exports.TemplatePanelProcessor = TemplatePanelProcessor;

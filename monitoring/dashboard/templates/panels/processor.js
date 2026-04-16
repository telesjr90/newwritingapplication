"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PanelProcessor = void 0;
const registry_1 = require("./transformations/registry");
class PanelProcessor {
    constructor() {
        this.transformationRegistry = new registry_1.TransformationRegistry();
    }
    async processPanel(panel, variables) {
        // Process basic panel properties
        const processedPanel = {
            ...panel,
            title: this.interpolateString(panel.title, variables),
            description: panel.description
                ? this.interpolateString(panel.description, variables)
                : undefined,
            config: await this.processPanelConfig(panel.config, variables),
            transformations: await this.processTransformations(panel.transformations || [], variables)
        };
        // Handle panel repetition if configured
        if (panel.repeat) {
            return this.handlePanelRepetition(processedPanel, variables);
        }
        return processedPanel;
    }
    async processPanelConfig(config, variables) {
        const processed = {};
        for (const [key, value] of Object.entries(config)) {
            processed[key] = await this.processConfigValue(value, variables);
        }
        return processed;
    }
    async processConfigValue(value, variables) {
        if (Array.isArray(value)) {
            return Promise.all(value.map(item => this.processConfigValue(item, variables)));
        }
        if (typeof value === 'object' && value !== null) {
            return this.processPanelConfig(value, variables);
        }
        if (typeof value === 'string') {
            return this.interpolateString(value, variables);
        }
        return value;
    }
    async processTransformations(transformations, variables) {
        return Promise.all(transformations.map(async (transform) => {
            try {
                const processor = this.transformationRegistry.getProcessor(transform.type);
                const processedConfig = await processor.processConfig(transform.config, variables);
                return {
                    ...transform,
                    config: processedConfig,
                    processed: true
                };
            }
            catch (error) {
                return {
                    ...transform,
                    processed: false,
                    error: error.message
                };
            }
        }));
    }
    async handlePanelRepetition(panel, variables) {
        if (!panel.repeat || !variables[panel.repeat.variable]) {
            return panel;
        }
        const values = Array.isArray(variables[panel.repeat.variable])
            ? variables[panel.repeat.variable]
            : [variables[panel.repeat.variable]];
        const repeatedPanels = values.map((value, index) => ({
            ...panel,
            id: `${panel.id}-${index}`,
            gridPos: this.calculateRepeatedPosition(panel.gridPos, index, panel.repeat),
            title: this.interpolateString(panel.title, { ...variables, [panel.repeat.variable]: value })
        }));
        return repeatedPanels[0]; // Return first panel for now, full repetition handled by dashboard
    }
    calculateRepeatedPosition(basePos, index, repeat) {
        if (!basePos)
            return undefined;
        const { direction, maxPerRow = 4 } = repeat;
        const row = direction === 'v' ? index : Math.floor(index / maxPerRow);
        const col = direction === 'h' ? index % maxPerRow : 0;
        return {
            x: basePos.x + (col * basePos.w),
            y: basePos.y + (row * basePos.h),
            w: basePos.w,
            h: basePos.h
        };
    }
    interpolateString(text, variables) {
        return text.replace(/\${([^}]+)}/g, (match, variable) => {
            const value = this.getNestedValue(variables, variable);
            return value !== undefined ? String(value) : match;
        });
    }
    getNestedValue(obj, path) {
        return path.split('.').reduce((current, part) => current?.[part], obj);
    }
}
exports.PanelProcessor = PanelProcessor;

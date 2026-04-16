"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalysisManager = void 0;
const frameworkIntegration_1 = require("./frameworkIntegration");
class AnalysisManager {
    constructor(customFramework) {
        if (customFramework) {
            this.frameworkIntegrator = new frameworkIntegration_1.FrameworkIntegrator(customFramework);
        }
    }
    async analyzeText(text) {
        // Perform standard Dramatica analysis
        const standardAnalysis = await this.performStandardAnalysis(text);
        if (this.frameworkIntegrator) {
            // Integrate custom framework analysis
            const customAnalysis = await this.performCustomAnalysis(text);
            return this.mergeAnalyses(standardAnalysis, customAnalysis);
        }
        return standardAnalysis;
    }
    async performCustomAnalysis(text) {
        // Analyze text using custom framework rules
        const customResults = await this.analyzeWithCustomRules(text);
        // Translate to Dramatica concepts
        return this.frameworkIntegrator.translateToDramatica(customResults);
    }
    async mergeAnalyses(dramatica, custom) {
        return {
            throughlines: this.mergeThroughlines(dramatica.throughlines, custom.throughlines),
            storyPoints: this.mergeStoryPoints(dramatica.storyPoints, custom.storyPoints),
            validation: await this.validateMergedAnalysis(dramatica, custom)
        };
    }
}
exports.AnalysisManager = AnalysisManager;

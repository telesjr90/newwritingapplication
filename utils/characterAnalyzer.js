"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhancedCharacterAnalyzer = void 0;
const characterDevelopmentAnalyzer_1 = require("../utils/characterDevelopmentAnalyzer");
class EnhancedCharacterAnalyzer {
    constructor(dramaticaStructure) {
        this.dramaticaStructure = dramaticaStructure;
        this.nlp = new NLPProcessor();
        this.developmentAnalyzer = new characterDevelopmentAnalyzer_1.CharacterDevelopmentAnalyzer();
    }
    async analyzeWithFeedback(text) {
        const basicAnalysis = await this.analyzeCharacter(text);
        const developmentAnalysis = await this.developmentAnalyzer
            .analyzeCharacterDevelopment(text, basicAnalysis.name);
        const feedback = await this.generateCharacterFeedback(basicAnalysis, developmentAnalysis, text);
        return {
            ...basicAnalysis,
            ...feedback,
            development: developmentAnalysis
        };
    }
    async generateCharacterFeedback(analysis, developmentAnalysis, text) {
        return {
            character: analysis.name,
            overall: await this.generateOverallFeedback(analysis),
            development: developmentAnalysis,
            relationships: await this.analyzeRelationships(analysis),
            suggestions: this.generateSuggestions(analysis)
        };
    }
    async generateOverallFeedback(analysis) {
        const consistencyScore = this.evaluateConsistency(analysis);
        const characterStrengths = this.identifyStrengths(analysis);
        const characterWeaknesses = this.identifyWeaknesses(analysis);
        return {
            score: this.calculateOverallScore(analysis),
            strengths: characterStrengths,
            weaknesses: characterWeaknesses,
            consistencyIssues: this.findConsistencyIssues(analysis)
        };
    }
    async analyzeDevelopment(analysis, text) {
        const scenes = await this.extractCharacterScenes(text, analysis.name);
        const arcProgress = this.calculateArcProgress(scenes, analysis);
        return {
            arcProgress,
            keyMoments: this.identifyKeyMoments(scenes, analysis),
            missingElements: this.findMissingElements(analysis)
        };
    }
}
exports.EnhancedCharacterAnalyzer = EnhancedCharacterAnalyzer;

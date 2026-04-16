"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CognitiveAnalyzer = void 0;
class CognitiveAnalyzer {
    constructor() {
        this.mentalModelTracker = new MentalModelTracker();
        this.decisionAnalyzer = new DecisionAnalyzer();
        this.beliefSystemAnalyzer = new BeliefSystemAnalyzer();
        this.learningPatternAnalyzer = new LearningPatternAnalyzer();
    }
    async analyzeCognition(character, context) {
        const mentalModels = await this.analyzeMentalModels(character, context);
        const decisionMaking = await this.analyzeDecisionMaking(character, context);
        const beliefs = await this.analyzeBeliefSystem(character, context);
        const learning = await this.analyzeLearningPatterns(character, context);
        return {
            mentalModels,
            decisionMaking,
            beliefs,
            learning
        };
    }
    async analyzeMentalModels(character, context) {
        const models = await this.mentalModelTracker.trackModels(character);
        const evolution = this.mentalModelTracker.analyzeEvolution(models);
        return {
            models,
            evolution,
            accuracy: this.evaluateModelAccuracy(models, context),
            adaptability: this.calculateAdaptability(evolution),
            complexity: this.assessModelComplexity(models)
        };
    }
    async analyzeDecisionMaking(character, context) {
        const processes = await this.decisionAnalyzer
            .trackDecisionProcesses(character);
        return {
            processes,
            patterns: this.identifyDecisionPatterns(processes),
            quality: this.evaluateDecisionQuality(processes, context),
            factors: this.analyzeDecisionFactors(processes, context)
        };
    }
}
exports.CognitiveAnalyzer = CognitiveAnalyzer;

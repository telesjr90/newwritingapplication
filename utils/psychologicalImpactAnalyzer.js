"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PsychologicalImpactAnalyzer = void 0;
class PsychologicalImpactAnalyzer {
    constructor() {
        this.emotionTracker = new EmotionTracker();
        this.cognitiveAnalyzer = new CognitiveAnalyzer();
        this.behaviorAnalyzer = new BehaviorAnalyzer();
        this.socialDynamicsAnalyzer = new SocialDynamicsAnalyzer();
        this.audienceResponseAnalyzer = new AudienceResponseAnalyzer();
    }
    async analyzePsychologicalImpact(resolution, character, context) {
        return {
            emotional: await this.analyzeEmotionalImpact(resolution, character),
            cognitive: await this.analyzeCognitiveImpact(resolution, character),
            behavioral: await this.analyzeBehavioralImpact(resolution, character),
            social: await this.analyzeSocialImpact(resolution, character, context),
            audience: this.predictAudienceImpact(resolution, character)
        };
    }
    async analyzeEmotionalImpact(resolution, character) {
        const emotionalStates = await this.emotionTracker
            .trackEmotionalStates(character, resolution);
        return {
            states: this.analyzeEmotionalTransitions(emotionalStates),
            intensity: this.calculateEmotionalIntensity(emotionalStates),
            valence: this.analyzeEmotionalValence(emotionalStates),
            complexity: this.evaluateEmotionalComplexity(emotionalStates)
        };
    }
    async analyzeCognitiveImpact(resolution, character) {
        const cognitiveChanges = await this.cognitiveAnalyzer
            .trackCognitiveChanges(character, resolution);
        return {
            awareness: this.evaluateAwareness(cognitiveChanges),
            growth: this.analyzeCognitiveGrowth(cognitiveChanges),
            decisionMaking: this.evaluateDecisionMaking(cognitiveChanges),
            beliefs: this.analyzeBeliefChanges(cognitiveChanges)
        };
    }
    async analyzeBehavioralImpact(resolution, character) {
        const behaviors = await this.behaviorAnalyzer
            .trackBehaviors(character, resolution);
        return {
            patterns: this.analyzeBehaviorPatterns(behaviors),
            adaptation: this.evaluateAdaptation(behaviors),
            responses: this.analyzeResponses(behaviors)
        };
    }
}
exports.PsychologicalImpactAnalyzer = PsychologicalImpactAnalyzer;

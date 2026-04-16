"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmotionTracker = void 0;
class EmotionTracker {
    constructor() {
        this.emotionDictionary = this.initializeEmotionDictionary();
        this.intensityThresholds = this.defineIntensityThresholds();
    }
    async trackEmotionalStates(character, resolution) {
        const states = [];
        const scenes = resolution.getRelatedScenes();
        for (const scene of scenes) {
            const emotionalState = await this.analyzeEmotionalState(character, scene);
            states.push(emotionalState);
        }
        return this.processEmotionalProgression(states);
    }
    async analyzeEmotionalState(character, scene) {
        const emotions = await this.detectEmotions(character, scene);
        const context = this.analyzeEmotionalContext(scene);
        const intensity = this.calculateIntensity(emotions, context);
        return {
            emotions,
            intensity,
            context,
            timestamp: scene.timestamp,
            triggers: this.identifyEmotionalTriggers(scene, character)
        };
    }
    processEmotionalProgression(states) {
        return states.map((state, index) => ({
            ...state,
            progression: this.calculateProgressionMetrics(states, index),
            significance: this.evaluateEmotionalSignificance(state, states)
        }));
    }
}
exports.EmotionTracker = EmotionTracker;

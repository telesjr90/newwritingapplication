"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmotionAnalyzer = void 0;
class EmotionAnalyzer {
    constructor() {
        this.emotionLexicon = this.loadEmotionLexicon();
        this.emotionPatterns = this.defineEmotionPatterns();
    }
    async analyzeEmotionalState(text) {
        const emotions = await this.detectEmotions(text);
        const intensity = this.calculateEmotionalIntensity(emotions);
        const dominantEmotion = this.identifyDominantEmotion(emotions);
        return {
            emotions,
            intensity,
            dominantEmotion,
            timestamp: new Date(),
            context: this.extractEmotionalContext(text)
        };
    }
    identifyEmotionalTransitions(states) {
        const transitions = [];
        for (let i = 1; i < states.length; i++) {
            const change = this.calculateEmotionalChange(states[i - 1], states[i]);
            if (this.isSignificantTransition(change)) {
                transitions.push({
                    from: states[i - 1],
                    to: states[i],
                    magnitude: change.magnitude,
                    type: this.categorizeTransition(change)
                });
            }
        }
        return transitions;
    }
    calculateEmotionalChange(previous, current) {
        // Calculate emotional vector changes
        const changes = new Map();
        for (const [emotion, intensity] of current.emotions) {
            const previousIntensity = previous.emotions.get(emotion) || 0;
            changes.set(emotion, intensity - previousIntensity);
        }
        return {
            changes,
            magnitude: this.calculateChangeMagnitude(changes),
            direction: this.determineChangeDirection(changes)
        };
    }
}
exports.EmotionAnalyzer = EmotionAnalyzer;

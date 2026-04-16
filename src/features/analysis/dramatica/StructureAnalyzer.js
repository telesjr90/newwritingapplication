"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StructureAnalyzer = void 0;
const logger_1 = require('../../../src/components/viz/charts');
class StructureAnalyzer {
    async analyze(text) {
        try {
            const acts = await this.identifyActs(text);
            const progression = await this.analyzeProgression(acts);
            const dynamics = await this.analyzeDynamics(text);
            return {
                acts,
                progression,
                dynamics,
                confidence: this.calculateConfidence(acts)
            };
        }
        catch (error) {
            logger_1.logger.error('Structure analysis failed', { error });
            throw error;
        }
    }
    async identifyActs(text) {
        const acts = [];
        // Act 1
        acts.push({
            id: 'act1',
            type: 'act',
            description: 'Setup and Initial Problem',
            dramaticValue: 1.0
        });
        // Add signposts within Act 1
        acts.push({
            id: 'signpost1',
            type: 'signpost',
            act: 1,
            domain: 'Universe',
            description: 'Initial Situation',
            dramaticValue: 0.8,
            dramaticaElements: ['situation', 'past']
        });
        // Similar pattern for other acts...
        return acts;
    }
    async analyzeProgression(acts) {
        return {
            throughlineProgress: this.calculateProgress(acts),
            signposts: acts.filter(act => act.type === 'signpost')
        };
    }
    async analyzeDynamics(text) {
        return {
            direction: this.determineDirection(text),
            approach: this.determineApproach(text),
            style: this.determineStyle(text)
        };
    }
    calculateProgress(acts) {
        const totalPoints = acts.reduce((sum, act) => sum + act.dramaticValue, 0);
        return totalPoints / acts.length;
    }
    determineDirection(text) {
        return text.match(/begin|initiate|start/i) ? 'start-stop' : 'stop-start';
    }
    determineApproach(text) {
        return text.match(/action|do|make|create/i) ? 'doer' : 'be-er';
    }
    determineStyle(text) {
        return text.match(/step|sequence|order|progression/i) ? 'linear' : 'holistic';
    }
    calculateConfidence(acts) {
        return acts.reduce((sum, act) => sum + act.dramaticValue, 0) / acts.length;
    }
}
exports.StructureAnalyzer = StructureAnalyzer;

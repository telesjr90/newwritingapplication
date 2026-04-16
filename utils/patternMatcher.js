"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatternMatcher = void 0;
class PatternMatcher {
    constructor() {
        this.library = new DomainPatternLibrary();
        this.matchThresholds = this.initializeThresholds();
    }
    matchPatterns(relationship) {
        const matches = [];
        // Match interaction patterns
        matches.push(...this.matchInteractionPatterns(relationship));
        // Match transformation patterns
        matches.push(...this.matchTransformationPatterns(relationship));
        // Match resonance patterns
        matches.push(...this.matchResonancePatterns(relationship));
        // Match evolution patterns
        matches.push(...this.matchEvolutionPatterns(relationship));
        return this.rankAndFilterMatches(matches);
    }
    matchInteractionPatterns(relationship) {
        const matches = [];
        // Direct pattern matching
        for (const pattern of this.library.patterns.interaction.direct.support) {
            const match = this.evaluateMatch(relationship, pattern);
            if (match.confidence > this.matchThresholds.direct) {
                matches.push(match);
            }
        }
        // Indirect pattern matching
        for (const pattern of this.library.patterns.interaction.indirect.influence) {
            const match = this.evaluateMatch(relationship, pattern);
            if (match.confidence > this.matchThresholds.indirect) {
                matches.push(match);
            }
        }
        return matches;
    }
    evaluateMatch(relationship, pattern) {
        const characteristics = this.matchCharacteristics(relationship.characteristics, pattern.characteristics);
        const conditions = this.checkConditions(relationship, pattern.conditions);
        return {
            patternId: pattern.id,
            confidence: this.calculateConfidence(characteristics, conditions),
            matches: this.gatherMatchEvidence(characteristics, conditions)
        };
    }
}
exports.PatternMatcher = PatternMatcher;

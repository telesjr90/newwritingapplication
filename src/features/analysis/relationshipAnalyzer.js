"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RelationshipAnalyzer = void 0;
const monitor_1 = require('../../src/components/viz/charts');
const config_1 = require('../../src/components/viz/charts');
class RelationshipAnalyzer {
    constructor(nlp) {
        this.contextWindow = 100; // characters
        this.nlp = nlp;
        this.relationshipPatterns = new Map([
            ['family', /(?:father|mother|sister|brother|daughter|son)/i],
            ['friend', /(?:friend|companion|ally|partner)/i],
            ['romantic', /(?:love|lover|husband|wife|married)/i],
            ['professional', /(?:colleague|coworker|boss|employee)/i]
        ]);
    }
    async analyze(text, characters) {
        monitor_1.performanceMonitor.startMeasurement('relationship-analysis');
        try {
            const relationships = [];
            // Analyze each pair of characters
            for (let i = 0; i < characters.length; i++) {
                for (let j = i + 1; j < characters.length; j++) {
                    const relationship = this.analyzeCharacterPair(text, characters[i], characters[j]);
                    if (relationship) {
                        relationships.push(relationship);
                    }
                }
            }
            monitor_1.performanceMonitor.endMeasurement('relationship-analysis');
            return relationships;
        }
        catch (error) {
            config_1.logger.error('Relationship analysis error', { error });
            throw error;
        }
    }
    analyzeCharacterPair(text, char1, char2) {
        const contexts = this.findSharedContexts(text, char1, char2);
        if (contexts.length === 0)
            return null;
        const relationshipType = this.determineRelationshipType(contexts);
        const strength = this.calculateRelationshipStrength(contexts);
        if (strength > 0.3) { // Minimum relationship strength threshold
            return {
                characters: [char1.id, char2.id],
                type: relationshipType,
                strength,
                evidence: contexts.slice(0, 3), // Store top 3 pieces of evidence
                confidence: this.calculateConfidence(contexts)
            };
        }
        return null;
    }
    findSharedContexts(text, char1, char2) {
        const contexts = [];
        const sentences = this.nlp.splitSentences(text);
        for (const sentence of sentences) {
            if (sentence.includes(char1.name) &&
                sentence.includes(char2.name)) {
                contexts.push(sentence);
            }
        }
        return contexts;
    }
    determineRelationshipType(contexts) {
        const typeCounts = new Map();
        for (const context of contexts) {
            for (const [type, pattern] of this.relationshipPatterns) {
                if (pattern.test(context)) {
                    typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
                }
            }
        }
        return Array.from(typeCounts.entries())
            .sort((a, b) => b[1] - a[1])[0]?.[0] || 'unknown';
    }
    calculateRelationshipStrength(contexts) {
        // Consider factors like:
        // - Number of shared contexts
        // - Emotional content
        // - Proximity in text
        return Math.min(contexts.length / 10, 1);
    }
    calculateConfidence(contexts) {
        // Consider factors like:
        // - Pattern match strength
        // - Context clarity
        // - Consistency across mentions
        return 0.5 + Math.min(contexts.length / 20, 0.5);
    }
}
exports.RelationshipAnalyzer = RelationshipAnalyzer;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FuzzyMatcher = void 0;
const fast_levenshtein_1 = require("fast-levenshtein");
class FuzzyMatcher {
    constructor(config = {}) {
        this.config = {
            stringThreshold: 0.8,
            numericalThreshold: 0.9,
            weightedAttributes: {
                type: 0.3,
                strength: 0.3,
                context: 0.2,
                metadata: 0.2
            },
            contextImportance: 0.7,
            ...config
        };
    }
    async findSimilarBeliefs(targetBelief, candidates, relations) {
        const results = [];
        for (const candidate of candidates) {
            if (candidate.id === targetBelief.id)
                continue;
            const similarity = await this.calculateBeliefSimilarity(targetBelief, candidate, relations);
            if (similarity.similarity >= this.config.stringThreshold) {
                results.push(similarity);
            }
        }
        return this.rankMatches(results);
    }
    async calculateBeliefSimilarity(belief1, belief2, relations) {
        const attributeScores = this.calculateAttributeScores(belief1, belief2);
        const contextualSimilarity = this.calculateContextualSimilarity(belief1, belief2);
        const structuralSimilarity = this.calculateStructuralSimilarity(belief1, belief2, relations);
        const similarity = this.combineScores(attributeScores, contextualSimilarity, structuralSimilarity);
        return {
            sourceId: belief1.id,
            targetId: belief2.id,
            similarity,
            matchDetails: {
                attributeScores,
                contextualSimilarity,
                structuralSimilarity
            },
            confidence: this.calculateConfidence(attributeScores, contextualSimilarity)
        };
    }
    calculateAttributeScores(belief1, belief2) {
        const scores = {};
        for (const [attribute, weight] of Object.entries(this.config.weightedAttributes)) {
            if (typeof belief1[attribute] === 'string' && typeof belief2[attribute] === 'string') {
                scores[attribute] = this.calculateStringSimilarity(belief1[attribute], belief2[attribute]);
            }
            else if (typeof belief1[attribute] === 'number' && typeof belief2[attribute] === 'number') {
                scores[attribute] = this.calculateNumericalSimilarity(belief1[attribute], belief2[attribute]);
            }
        }
        return scores;
    }
    calculateStringSimilarity(str1, str2) {
        const maxLength = Math.max(str1.length, str2.length);
        const distance = fast_levenshtein_1.levenshtein.get(str1.toLowerCase(), str2.toLowerCase());
        return 1 - distance / maxLength;
    }
    calculateNumericalSimilarity(num1, num2) {
        const maxValue = Math.max(Math.abs(num1), Math.abs(num2));
        return 1 - Math.abs(num1 - num2) / (maxValue || 1);
    }
    calculateContextualSimilarity(belief1, belief2) {
        if (!belief1.context || !belief2.context)
            return 0;
        const contextFactors = [
            'domain',
            'timeframe',
            'source',
            'confidence'
        ];
        const similarities = contextFactors.map(factor => {
            if (!belief1.context[factor] || !belief2.context[factor])
                return 0;
            if (typeof belief1.context[factor] === 'string') {
                return this.calculateStringSimilarity(belief1.context[factor], belief2.context[factor]);
            }
            return this.calculateNumericalSimilarity(belief1.context[factor], belief2.context[factor]);
        });
        return similarities.reduce((sum, score) => sum + score, 0) / similarities.length;
    }
    calculateStructuralSimilarity(belief1, belief2, relations) {
        const relations1 = this.getRelatedBeliefs(belief1.id, relations);
        const relations2 = this.getRelatedBeliefs(belief2.id, relations);
        const maxRelations = Math.max(relations1.length, relations2.length);
        if (maxRelations === 0)
            return 1;
        const commonRelations = relations1.filter(r1 => relations2.some(r2 => this.areRelationsSimilar(r1, r2)));
        return commonRelations.length / maxRelations;
    }
    getRelatedBeliefs(beliefId, relations) {
        return relations.filter(r => r.sourceId === beliefId || r.targetId === beliefId);
    }
    areRelationsSimilar(relation1, relation2) {
        return (relation1.type === relation2.type &&
            this.calculateNumericalSimilarity(relation1.strength, relation2.strength) >
                this.config.numericalThreshold);
    }
    combineScores(attributeScores, contextualSimilarity, structuralSimilarity) {
        const attributeScore = Object.entries(attributeScores).reduce((sum, [attr, score]) => sum + score * (this.config.weightedAttributes[attr] || 0), 0);
        return (attributeScore * (1 - this.config.contextImportance) +
            (contextualSimilarity * 0.6 + structuralSimilarity * 0.4) *
                this.config.contextImportance);
    }
    calculateConfidence(attributeScores, contextualSimilarity) {
        const scores = Object.values(attributeScores);
        const variance = this.calculateVariance(scores);
        const consistencyFactor = 1 - Math.sqrt(variance);
        return ((consistencyFactor * 0.7 + contextualSimilarity * 0.3) *
            Math.min(...scores.filter(s => s > 0)));
    }
    calculateVariance(numbers) {
        const mean = numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
        const squaredDiffs = numbers.map(n => Math.pow(n - mean, 2));
        return squaredDiffs.reduce((sum, sq) => sum + sq, 0) / numbers.length;
    }
    rankMatches(matches) {
        return matches.sort((a, b) => {
            const scoreA = a.similarity * 0.7 + a.confidence * 0.3;
            const scoreB = b.similarity * 0.7 + b.confidence * 0.3;
            return scoreB - scoreA;
        });
    }
}
exports.FuzzyMatcher = FuzzyMatcher;

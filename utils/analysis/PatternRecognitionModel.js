"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextAwarePatternMatcher = void 0;
class ContextAwarePatternMatcher {
    constructor() {
        this.contextPatterns = new Map();
        this.contextWeights = {
            domain: 0.4,
            timeframe: 0.3,
            strength: 0.2,
            confidence: 0.1
        };
    }
    async detectPatterns(beliefs, relations, context) {
        const results = [];
        for (const pattern of this.contextPatterns.values()) {
            const match = await this.matchPattern(pattern, beliefs, relations, context);
            if (match) {
                results.push(match);
            }
        }
        return this.rankResults(results);
    }
    async matchPattern(pattern, beliefs, relations, context) {
        const structuralMatch = this.checkStructuralMatch(pattern, beliefs, relations);
        if (!structuralMatch)
            return null;
        const contextScore = this.calculateContextScore(pattern.context, context);
        if (contextScore < 0.6)
            return null; // Minimum context relevance threshold
        return {
            patternId: pattern.id,
            matchedNodes: structuralMatch.nodes,
            matchedRelations: structuralMatch.relations,
            contextScore,
            confidence: this.calculateConfidence(structuralMatch, contextScore),
            metadata: {
                contextualFactors: this.identifyContextualFactors(pattern, context),
                temporalRelevance: this.calculateTemporalRelevance(pattern, context),
                domainAlignment: this.calculateDomainAlignment(pattern, context)
            }
        };
    }
    checkStructuralMatch(pattern, beliefs, relations) {
        // Implement subgraph isomorphism check
        const matchedNodes = this.findMatchingNodes(pattern, beliefs);
        if (matchedNodes.length === 0)
            return null;
        const matchedRelations = this.findMatchingRelations(pattern, relations, matchedNodes);
        if (matchedRelations.length === 0)
            return null;
        return { nodes: matchedNodes, relations: matchedRelations };
    }
    findMatchingNodes(pattern, beliefs) {
        return beliefs
            .filter(belief => this.nodeMatchesPattern(belief, pattern))
            .map(belief => belief.id);
    }
    findMatchingRelations(pattern, relations, matchedNodes) {
        return relations
            .filter(relation => this.relationMatchesPattern(relation, pattern, matchedNodes))
            .map(relation => relation.id);
    }
    calculateContextScore(patternContext, currentContext) {
        let score = 0;
        let totalWeight = 0;
        for (const [factor, weight] of Object.entries(this.contextWeights)) {
            const factorScore = this.calculateFactorScore(patternContext[factor], currentContext[factor]);
            score += factorScore * weight;
            totalWeight += weight;
        }
        return score / totalWeight;
    }
    calculateFactorScore(patternValue, currentValue) {
        if (typeof patternValue === 'string') {
            return patternValue === currentValue ? 1 : 0;
        }
        if (typeof patternValue === 'number') {
            return 1 - Math.abs(patternValue - currentValue);
        }
        return 0;
    }
    calculateConfidence(structuralMatch, contextScore) {
        const structuralConfidence = Math.min(structuralMatch.nodes.length / 5, structuralMatch.relations.length / 8);
        return (structuralConfidence * 0.7 + contextScore * 0.3);
    }
    identifyContextualFactors(pattern, context) {
        const factors = [];
        for (const [factor, value] of Object.entries(pattern.context)) {
            if (this.isFactorRelevant(value, context[factor])) {
                factors.push(factor);
            }
        }
        return factors;
    }
    calculateTemporalRelevance(pattern, context) {
        if (!pattern.context.timeframe || !context.timeframe)
            return 0;
        // Implement temporal relevance calculation
        return 0.8; // Placeholder
    }
    calculateDomainAlignment(pattern, context) {
        if (!pattern.context.domain || !context.domain)
            return 0;
        // Implement domain alignment calculation
        return 0.9; // Placeholder
    }
    rankResults(results) {
        return results.sort((a, b) => {
            const scoreA = a.confidence * 0.6 + a.contextScore * 0.4;
            const scoreB = b.confidence * 0.6 + b.contextScore * 0.4;
            return scoreB - scoreA;
        });
    }
    isFactorRelevant(patternValue, contextValue) {
        if (typeof patternValue !== typeof contextValue)
            return false;
        if (typeof patternValue === 'number') {
            return Math.abs(patternValue - contextValue) < 0.2;
        }
        return patternValue === contextValue;
    }
}
exports.ContextAwarePatternMatcher = ContextAwarePatternMatcher;

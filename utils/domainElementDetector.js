"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainElementDetector = void 0;
class DomainElementDetector {
    constructor() {
        this.elementPatterns = this.initializePatterns();
        this.domainRules = this.initializeDomainRules();
    }
    async detectElements(text) {
        const tokens = await this.tokenizeText(text);
        const patterns = this.matchPatterns(tokens);
        const elements = this.extractElements(patterns);
        return this.validateAndEnrichElements(elements);
    }
    matchPatterns(tokens) {
        const matches = [];
        for (const [patternId, pattern] of this.elementPatterns) {
            const patternMatches = this.findPatternMatches(tokens, pattern);
            matches.push(...patternMatches.map(match => ({
                patternId,
                match,
                confidence: this.calculateConfidence(match, pattern)
            })));
        }
        return this.filterAndRankMatches(matches);
    }
    extractElements(patterns) {
        return patterns
            .filter(pattern => this.meetsThreshold(pattern))
            .map(pattern => this.createDomainElement(pattern));
    }
    validateAndEnrichElements(elements) {
        return elements
            .filter(element => this.validateElement(element))
            .map(element => this.enrichElementData(element));
    }
}
exports.DomainElementDetector = DomainElementDetector;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainAnalyzer = void 0;
class DomainAnalyzer {
    constructor() {
        this.elementDetector = new DomainElementDetector();
        this.relationshipAnalyzer = new DomainRelationshipAnalyzer();
        this.contextAnalyzer = new DomainContextAnalyzer();
        this.metricsCalculator = new DomainMetricsCalculator();
    }
    async analyzeDomains(text, storyContext) {
        const primaryDomain = await this.identifyPrimaryDomain(text);
        const secondaryDomains = await this.identifySecondaryDomains(text, primaryDomain);
        const relationships = this.analyzeRelationships(primaryDomain, secondaryDomains);
        const context = await this.analyzeContext(text, storyContext);
        return {
            primary: primaryDomain,
            secondary: secondaryDomains,
            relationships,
            context,
            metrics: this.calculateMetrics(primaryDomain, secondaryDomains, relationships)
        };
    }
    async identifyPrimaryDomain(text) {
        const elements = await this.elementDetector.detectElements(text);
        const domainType = this.determineDomainType(elements);
        return {
            id: generateUniqueId(),
            type: domainType,
            elements,
            characteristics: this.analyzeCharacteristics(elements),
            influence: this.calculateInfluence(elements)
        };
    }
    async identifySecondaryDomains(text, primaryDomain) {
        const potentialDomains = await this.detectPotentialDomains(text);
        return potentialDomains
            .filter(domain => this.isSignificantDomain(domain, primaryDomain))
            .map(domain => this.enrichDomainData(domain));
    }
    analyzeRelationships(primary, secondary) {
        return this.relationshipAnalyzer.analyzeRelationships(primary, secondary);
    }
}
exports.DomainAnalyzer = DomainAnalyzer;

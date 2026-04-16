"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainRelationshipAnalyzer = void 0;
class DomainRelationshipAnalyzer {
    constructor() {
        this.patternDetector = new RelationshipPatternDetector();
        this.dynamicsAnalyzer = new RelationshipDynamicsAnalyzer();
        this.impactAnalyzer = new SystemicImpactAnalyzer();
        this.evolutionTracker = new RelationshipEvolutionTracker();
    }
    async analyzeRelationships(domains, context) {
        const relationships = await this.identifyRelationships(domains);
        const patterns = this.detectPatterns(relationships);
        const dynamics = await this.analyzeDynamics(relationships, context);
        const impact = this.assessSystemicImpact(relationships, patterns, dynamics);
        return {
            relationships,
            patterns,
            dynamics,
            impact
        };
    }
    async identifyRelationships(domains) {
        const relationships = [];
        for (let i = 0; i < domains.length; i++) {
            for (let j = i + 1; j < domains.length; j++) {
                const relationship = await this.analyzeRelationship(domains[i], domains[j]);
                if (this.isSignificantRelationship(relationship)) {
                    relationships.push(relationship);
                }
            }
        }
        return this.enrichRelationships(relationships);
    }
    async analyzeRelationship(domain1, domain2) {
        const interactions = await this.analyzeInteractions(domain1, domain2);
        const evolution = await this.trackEvolution(domain1, domain2);
        return {
            id: generateUniqueId(),
            domains: [domain1.id, domain2.id],
            type: this.determineRelationshipType(domain1, domain2),
            characteristics: this.analyzeCharacteristics(domain1, domain2),
            interactions,
            evolution
        };
    }
    async analyzeDynamics(relationships, context) {
        return this.dynamicsAnalyzer.analyzeDynamics(relationships, context);
    }
}
exports.DomainRelationshipAnalyzer = DomainRelationshipAnalyzer;

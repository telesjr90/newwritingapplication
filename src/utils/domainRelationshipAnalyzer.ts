import {
    DomainRelationshipAnalysis,
    EnhancedDomainRelationship,
    RelationshipPattern,
    RelationshipDynamics,
    SystemicImpact
} from '@/utils/types/domainRelationships';

export class DomainRelationshipAnalyzer {
    private patternDetector: RelationshipPatternDetector;
    private dynamicsAnalyzer: RelationshipDynamicsAnalyzer;
    private impactAnalyzer: SystemicImpactAnalyzer;
    private evolutionTracker: RelationshipEvolutionTracker;

    constructor() {
        this.patternDetector = new RelationshipPatternDetector();
        this.dynamicsAnalyzer = new RelationshipDynamicsAnalyzer();
        this.impactAnalyzer = new SystemicImpactAnalyzer();
        this.evolutionTracker = new RelationshipEvolutionTracker();
    }

    async analyzeRelationships(
        domains: StoryDomain[],
        context: StoryContext
    ): Promise<DomainRelationshipAnalysis> {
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

    private async identifyRelationships(
        domains: StoryDomain[]
    ): Promise<EnhancedDomainRelationship[]> {
        const relationships: EnhancedDomainRelationship[] = [];

        for (let i = 0; i < domains.length; i++) {
            for (let j = i + 1; j < domains.length; j++) {
                const relationship = await this.analyzeRelationship(
                    domains[i],
                    domains[j]
                );
                
                if (this.isSignificantRelationship(relationship)) {
                    relationships.push(relationship);
                }
            }
        }

        return this.enrichRelationships(relationships);
    }

    private async analyzeRelationship(
        domain1: StoryDomain,
        domain2: StoryDomain
    ): Promise<EnhancedDomainRelationship> {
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

    private async analyzeDynamics(
        relationships: EnhancedDomainRelationship[],
        context: StoryContext
    ): Promise<RelationshipDynamics> {
        return this.dynamicsAnalyzer.analyzeDynamics(relationships, context);
    }
} 

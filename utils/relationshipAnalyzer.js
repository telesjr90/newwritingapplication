"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RelationshipAnalyzer = void 0;
class RelationshipAnalyzer {
    constructor() {
        this.connectionMapper = new ConnectionMapper();
        this.dynamicsAnalyzer = new DynamicsAnalyzer();
        this.patternDetector = new PatternDetector();
        this.influenceCalculator = new InfluenceCalculator();
    }
    async analyzeConnections(character, story) {
        const direct = await this.connectionMapper
            .mapDirectConnections(character, story);
        const indirect = await this.connectionMapper
            .mapIndirectConnections(character, story);
        const potential = this.connectionMapper
            .identifyPotentialConnections(character, story);
        return {
            direct: this.enrichConnectionData(direct),
            indirect: this.enrichConnectionData(indirect),
            potential
        };
    }
    async analyzeDynamics(character, story) {
        const current = await this.dynamicsAnalyzer
            .analyzeCurrentDynamics(character, story);
        const history = await this.dynamicsAnalyzer
            .trackDynamicChanges(character, story);
        const tensions = this.dynamicsAnalyzer
            .identifyTensions(current, history);
        return {
            current,
            history,
            tensions
        };
    }
    analyzePatterns(character, story) {
        return {
            recurring: this.patternDetector.findRecurringPatterns(character, story),
            emerging: this.patternDetector.detectEmergingPatterns(character, story),
            problematic: this.patternDetector.identifyProblematicPatterns(character, story)
        };
    }
    enrichConnectionData(connections) {
        return connections.map(connection => ({
            ...connection,
            strength: this.calculateConnectionStrength(connection),
            quality: this.evaluateConnectionQuality(connection),
            potential: this.assessConnectionPotential(connection)
        }));
    }
}
exports.RelationshipAnalyzer = RelationshipAnalyzer;

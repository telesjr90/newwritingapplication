"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CharacterContextAnalyzer = void 0;
class CharacterContextAnalyzer {
    constructor() {
        this.individualAnalyzer = new IndividualAnalyzer();
        this.relationshipAnalyzer = new RelationshipAnalyzer();
        this.groupAnalyzer = new GroupAnalyzer();
        this.influenceAnalyzer = new InfluenceAnalyzer();
    }
    async analyzeCharacterContext(character, story) {
        const [individual, relationships, group, influence] = await Promise.all([
            this.analyzeIndividual(character, story),
            this.analyzeRelationships(character, story),
            this.analyzeGroupDynamics(character, story),
            this.analyzeInfluence(character, story)
        ]);
        return {
            individual,
            relationships,
            group,
            influence
        };
    }
    async analyzeIndividual(character, story) {
        const arc = await this.individualAnalyzer.analyzeArc(character, story);
        const development = await this.individualAnalyzer.analyzeDevelopment(character);
        const psychology = await this.individualAnalyzer.analyzePsychology(character);
        const motivation = this.individualAnalyzer.analyzeMotivation(character);
        return {
            arc,
            development,
            psychology,
            motivation
        };
    }
    async analyzeRelationships(character, story) {
        return {
            connections: await this.relationshipAnalyzer
                .analyzeConnections(character, story),
            dynamics: await this.relationshipAnalyzer
                .analyzeDynamics(character, story),
            influence: this.relationshipAnalyzer
                .analyzeInfluence(character, story),
            patterns: await this.relationshipAnalyzer
                .analyzePatterns(character, story)
        };
    }
}
exports.CharacterContextAnalyzer = CharacterContextAnalyzer;

import {
    DetailedCharacterContext,
    IndividualAnalysis,
    RelationshipAnalysis,
    GroupAnalysis,
    InfluenceAnalysis
} from '@/utils/types/characterContext';

export class CharacterContextAnalyzer {
    private individualAnalyzer: IndividualAnalyzer;
    private relationshipAnalyzer: RelationshipAnalyzer;
    private groupAnalyzer: GroupAnalyzer;
    private influenceAnalyzer: InfluenceAnalyzer;

    constructor() {
        this.individualAnalyzer = new IndividualAnalyzer();
        this.relationshipAnalyzer = new RelationshipAnalyzer();
        this.groupAnalyzer = new GroupAnalyzer();
        this.influenceAnalyzer = new InfluenceAnalyzer();
    }

    async analyzeCharacterContext(
        character: Character,
        story: Story
    ): Promise<DetailedCharacterContext> {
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

    private async analyzeIndividual(
        character: Character,
        story: Story
    ): Promise<IndividualAnalysis> {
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

    private async analyzeRelationships(
        character: Character,
        story: Story
    ): Promise<RelationshipAnalysis> {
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

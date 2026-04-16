"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const characterContextAnalyzer_1 = require("../utils/characterContextAnalyzer");
const relationshipAnalyzer_1 = require("../utils/relationshipAnalyzer");
describe('Character Context Analysis', () => {
    const contextAnalyzer = new characterContextAnalyzer_1.CharacterContextAnalyzer();
    const relationshipAnalyzer = new relationshipAnalyzer_1.RelationshipAnalyzer();
    test('analyzes individual character context comprehensively', async () => {
        const character = createTestCharacter();
        const story = createTestStory();
        const context = await contextAnalyzer
            .analyzeCharacterContext(character, story);
        expect(context.individual.arc.progression).toHaveLength.greaterThan(0);
        expect(context.individual.development.growth).toBeDefined();
        expect(context.individual.psychology.patterns).toHaveLength.greaterThan(0);
        expect(context.individual.motivation.strength).toBeGreaterThan(0);
    });
    test('analyzes relationship connections effectively', async () => {
        const character = createTestCharacter();
        const story = createTestStory();
        const connections = await relationshipAnalyzer
            .analyzeConnections(character, story);
        expect(connections.direct).toHaveLength.greaterThan(0);
        expect(connections.indirect).toBeDefined();
        expect(connections.potential).toHaveLength.greaterThan(0);
    });
    test('tracks relationship dynamics', async () => {
        const character = createTestCharacter();
        const story = createTestStory();
        const dynamics = await relationshipAnalyzer
            .analyzeDynamics(character, story);
        expect(dynamics.current).toHaveLength.greaterThan(0);
        expect(dynamics.history).toBeDefined();
        expect(dynamics.tensions).toHaveLength.greaterThan(0);
    });
    test('analyzes group dynamics and influence', async () => {
        const character = createTestCharacter();
        const story = createTestStory();
        const context = await contextAnalyzer
            .analyzeCharacterContext(character, story);
        expect(context.group.dynamics.power).toHaveLength.greaterThan(0);
        expect(context.group.roles.emerging).toBeDefined();
        expect(context.influence.network.centrality.size).toBeGreaterThan(0);
    });
});

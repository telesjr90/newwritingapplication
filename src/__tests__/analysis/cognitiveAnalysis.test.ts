import { CognitiveAnalyzer } from '../utils/cognitiveAnalyzer';
import { DecisionAnalyzer } from '../utils/decisionAnalyzer';

describe('Cognitive Analysis System', () => {
    const cognitiveAnalyzer = new CognitiveAnalyzer();
    const decisionAnalyzer = new DecisionAnalyzer();

    test('analyzes mental models comprehensively', async () => {
        const character = createTestCharacter();
        const context = createTestContext();

        const analysis = await cognitiveAnalyzer.analyzeCognition(
            character,
            context
        );

        expect(analysis.mentalModels.models).toHaveLength.greaterThan(0);
        expect(analysis.mentalModels.evolution).toBeDefined();
        expect(analysis.mentalModels.complexity.depth).toBeGreaterThan(0);
    });

    test('tracks decision-making processes', async () => {
        const character = createTestCharacter();
        const processes = await decisionAnalyzer.trackDecisionProcesses(character);

        expect(processes).toHaveLength.greaterThan(0);
        expect(processes[0].factors).toBeDefined();
        expect(processes[0].reasoning).toBeDefined();
    });

    test('evaluates belief system changes', async () => {
        const analysis = await cognitiveAnalyzer.analyzeCognition(
            createTestCharacter(),
            createTestContext()
        );

        expect(analysis.beliefs.core).toHaveLength.greaterThan(0);
        expect(analysis.beliefs.changes.gradual).toBeDefined();
        expect(analysis.beliefs.structure.coherence).toBeGreaterThan(0);
    });

    test('analyzes learning patterns', async () => {
        const analysis = await cognitiveAnalyzer.analyzeCognition(
            createTestCharacter(),
            createTestContext()
        );

        expect(analysis.learning.patterns).toHaveLength.greaterThan(0);
        expect(analysis.learning.capacity.speed).toBeDefined();
        expect(analysis.learning.insights.major).toHaveLength.greaterThan(0);
    });
}); 
import { StructureAnalyzer } from './StructureAnalyzer';
import { StoryPoint } from '../../types/dramatica';

describe('StructureAnalyzer', () => {
    let analyzer: StructureAnalyzer;

    beforeEach(() => {
        analyzer = new StructureAnalyzer();
    });

    test('should identify story structure elements', async () => {
        const text = `
            Act 1: John discovers the ancient prophecy.
            Act 2: He begins his journey, facing initial challenges.
            Act 3: The final confrontation approaches.
            Act 4: Resolution and transformation achieved.
        `;

        const result = await analyzer.analyze(text);

        expect(result.acts).toHaveLength(4);
        expect(result.progression).toBeDefined();
        expect(result.dynamics).toBeDefined();
    });

    test('should calculate proper dramatic values', async () => {
        const text = 'A complete story with clear progression';
        const result = await analyzer.analyze(text);

        expect(result.confidence).toBeGreaterThan(0);
        expect(result.confidence).toBeLessThanOrEqual(1);
    });

    test('should identify story dynamics', async () => {
        const text = 'He took action, following a step-by-step approach';
        const result = await analyzer.analyze(text);

        expect(result.dynamics.approach).toBe('doer');
        expect(result.dynamics.style).toBe('linear');
    });
}); 
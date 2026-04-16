import { DramaticaEngine } from '../../../analysis/dramatica/engine';
import { createTestEngine, mockAnalysisResult } from '../core/test-helpers';

describe('DramaticaEngine Unit Tests', () => {
    let engine: DramaticaEngine;

    beforeEach(() => {
        engine = createTestEngine();
    });

    describe('Text Analysis', () => {
        test('should analyze basic text', async () => {
            const result = await engine.analyze('Simple test text');
            expect(result).toBeDefined();
            expect(result.dramatica).toBeDefined();
        });

        test('should handle empty text', async () => {
            await expect(engine.analyze('')).rejects.toThrow('Invalid input');
        });
    });

    describe('Character Analysis', () => {
        test('should detect character roles', async () => {
            const text = 'John fought against evil. Mary opposed him.';
            const result = await engine.analyze(text);
            
            expect(result.characters).toHaveLength(2);
            expect(result.characters[0].role).toBe('protagonist');
            expect(result.characters[1].role).toBe('antagonist');
        });
    });
}); 
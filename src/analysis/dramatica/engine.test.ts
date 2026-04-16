import { DramaticaEngine } from './engine';
import { CharacterDetector } from '../characterDetector';

describe('DramaticaEngine', () => {
    let engine: DramaticaEngine;
    let characterDetector: CharacterDetector;

    beforeEach(() => {
        engine = new DramaticaEngine();
        characterDetector = new CharacterDetector();
    });

    test('should perform complete dramatica analysis', async () => {
        const text = 'John, the determined hero, faced his greatest challenge...';
        const result = await engine.analyze(text);

        expect(result.throughlines).toBeDefined();
        expect(result.structure).toBeDefined();
        expect(result.elements).toBeDefined();
        expect(result.metadata.version).toBe('1.0');
    });

    test('should analyze throughlines correctly', async () => {
        const text = `
            John struggled with his inner demons while leading the resistance.
            Mary opposed his every move, representing the established order.
            Their conflict reflected deeper societal issues.
        `;

        const result = await engine.analyze(text);
        
        expect(result.throughlines).toMatchObject({
            overall: expect.objectContaining({
                domain: expect.any(String),
                concern: expect.any(String)
            }),
            main_character: expect.objectContaining({
                domain: expect.any(String),
                concern: expect.any(String)
            })
        });
    });

    test('should handle empty text', async () => {
        await expect(engine.analyze('')).rejects.toThrow('Invalid input');
    });

    test('should integrate with character detection', async () => {
        const text = 'John led the charge while Mary plotted against him.';
        const [analysis, characters] = await Promise.all([
            engine.analyze(text),
            characterDetector.detect(text)
        ]);

        expect(characters).toHaveLength(2);
        expect(characters[0].role?.type).toBe('protagonist');
        expect(characters[1].role?.type).toBe('antagonist');
        expect(analysis.elements).toBeDefined();
    });
}); 
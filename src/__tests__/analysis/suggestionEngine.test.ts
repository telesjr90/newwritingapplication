import { SuggestionEngine } from '../../analysis/suggestionEngine';
import type { AISuggestion } from '../../types/ai';

describe('SuggestionEngine', () => {
    let engine: SuggestionEngine;

    beforeEach(() => {
        engine = new SuggestionEngine();
    });

    it('should generate belief-based suggestions', async () => {
        const context = {
            precedingText: '',
            currentText: `
                The theme of justice ran deep through their society.
                Every decision was weighed against moral and ethical standards.
                Truth and fairness guided their actions.
            `,
            followingText: '',
            cursorPosition: 0
        };

        const suggestions = await engine.analyzeSuggestions(context, {
            focusAreas: ['belief']
        });

        expect(suggestions.length).toBeGreaterThan(0);
        expect(suggestions[0].type).toBe('belief');
        expect(suggestions[0].confidence).toBeGreaterThan(0.6);
        expect(suggestions[0].content).toContain('justice');
    });

    it('should generate value-based suggestions', async () => {
        const context = {
            precedingText: '',
            currentText: `
                He was furious at the injustice.
                His anger burned with intense rage,
                as he witnessed the corruption unfold.
            `,
            followingText: '',
            cursorPosition: 0
        };

        const suggestions = await engine.analyzeSuggestions(context, {
            focusAreas: ['value']
        });

        expect(suggestions.length).toBeGreaterThan(0);
        expect(suggestions[0].type).toBe('value');
        expect(suggestions[0].confidence).toBeGreaterThan(0.7);
        expect(suggestions[0].content).toContain('anger');
    });

    it('should generate conflict-based suggestions', async () => {
        const context = {
            precedingText: 'Earlier that day, everything was calm.',
            currentText: `
                Suddenly, the tension in the room became unbearable.
                Hearts pounded as footsteps approached.
                Time seemed to freeze as they waited.
            `,
            followingText: 'Later, they would reflect on what happened.',
            cursorPosition: 50
        };

        const suggestions = await engine.analyzeSuggestions(context, {
            focusAreas: ['conflict']
        });

        expect(suggestions.length).toBeGreaterThan(0);
        expect(suggestions[0].type).toBe('conflict');
        expect(suggestions[0].confidence).toBeGreaterThan(0.6);
        expect(suggestions[0].content).toContain('tension');
    });

    it('should generate relationship-based suggestions', async () => {
        const context = {
            precedingText: '',
            currentText: `
                Their love required great sacrifice.
                The burden of their relationship weighed heavily,
                yet their loyalty remained unshaken.
            `,
            followingText: '',
            cursorPosition: 0
        };

        const suggestions = await engine.analyzeSuggestions(context, {
            focusAreas: ['relationship']
        });

        expect(suggestions.length).toBeGreaterThan(0);
        expect(suggestions[0].type).toBe('relationship');
        expect(suggestions[0].confidence).toBeGreaterThan(0.5);
        expect(suggestions[0].content).toContain('relationship');
    });

    it('should respect maxSuggestions option', async () => {
        const context = {
            precedingText: '',
            currentText: `
                Love and sacrifice intertwined.
                Justice and power clashed.
                Identity and growth emerged.
                Truth and morality prevailed.
            `,
            followingText: '',
            cursorPosition: 0
        };

        const maxSuggestions = 2;
        const suggestions = await engine.analyzeSuggestions(context, {
            maxSuggestions
        });

        expect(suggestions.length).toBeLessThanOrEqual(maxSuggestions);
    });

    it('should filter by confidence threshold', async () => {
        const context = {
            precedingText: '',
            currentText: 'A simple story with minimal thematic elements.',
            followingText: '',
            cursorPosition: 0
        };

        const minConfidence = 0.8;
        const suggestions = await engine.analyzeSuggestions(context, {
            minConfidence
        });

        suggestions.forEach(suggestion => {
            expect(suggestion.confidence).toBeGreaterThanOrEqual(minConfidence);
        });
    });

    it('should use cache for identical contexts', async () => {
        const context = {
            precedingText: '',
            currentText: 'A test sentence for caching.',
            followingText: '',
            cursorPosition: 0
        };

        // First call should analyze
        const firstSuggestions = await engine.analyzeSuggestions(context);
        
        // Second call should use cache
        const secondSuggestions = await engine.analyzeSuggestions(context);

        expect(secondSuggestions).toEqual(firstSuggestions);
    });

    it('should clear cache when requested', async () => {
        const context = {
            precedingText: '',
            currentText: 'Another test sentence.',
            followingText: '',
            cursorPosition: 0
        };

        // First call
        const firstSuggestions = await engine.analyzeSuggestions(context);
        
        // Clear cache
        engine.clearCache();
        
        // Second call should reanalyze
        const secondSuggestions = await engine.analyzeSuggestions(context);

        expect(secondSuggestions).toEqual(firstSuggestions);
        expect(engine.getLastAnalysis().size).toBeGreaterThan(0);
    });

    it('should handle empty text', async () => {
        const context = {
            precedingText: '',
            currentText: '',
            followingText: '',
            cursorPosition: 0
        };

        const suggestions = await engine.analyzeSuggestions(context);

        expect(suggestions).toHaveLength(0);
    });

    it('should provide relevant text context', async () => {
        const context = {
            precedingText: '',
            currentText: 'A significant moment of character development.',
            followingText: '',
            cursorPosition: 15
        };

        const suggestions = await engine.analyzeSuggestions(context);

        suggestions.forEach(suggestion => {
            expect(suggestion.relatedText).toBeDefined();
            expect(suggestion.relatedText?.content).toBeTruthy();
            expect(suggestion.relatedText?.start).toBeDefined();
            expect(suggestion.relatedText?.end).toBeDefined();
        });
    });
}); 
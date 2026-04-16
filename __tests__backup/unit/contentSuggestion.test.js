"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const contentSuggestionGenerator_1 = require("../utils/contentSuggestionGenerator");
const suggestionEngine_1 = require("../utils/suggestionEngine");
describe('Content Suggestion System', () => {
    const generator = new contentSuggestionGenerator_1.ContentSuggestionGenerator();
    const engine = new suggestionEngine_1.SuggestionEngine();
    test('generates relevant content suggestions', async () => {
        const story = createTestStory();
        const context = createTestContext();
        const suggestionSystem = await generator.generateSuggestions(story, context);
        expect(suggestionSystem.suggestions).toHaveLength.greaterThan(0);
        expect(suggestionSystem.priorities.immediate).toBeDefined();
        expect(suggestionSystem.context.storyPhase).toBeDefined();
    });
    test('creates character development suggestions', async () => {
        const story = createTestStory();
        const context = createTestContext();
        const character = story.getCharacters()[0];
        const suggestions = await engine.generateCharacterSuggestions(story, context);
        expect(suggestions).toHaveLength.greaterThan(0);
        expect(suggestions[0].type).toBe('character_development');
        expect(suggestions[0].impact.character.development).toBeGreaterThan(0);
    });
    test('prioritizes suggestions correctly', async () => {
        const story = createTestStory();
        const context = createTestContext();
        const suggestionSystem = await generator.generateSuggestions(story, context);
        expect(suggestionSystem.priorities.immediate[0].relevance)
            .toBeGreaterThan(suggestionSystem.priorities.high[0].relevance);
        expect(suggestionSystem.priorities.high[0].relevance)
            .toBeGreaterThan(suggestionSystem.priorities.medium[0].relevance);
    });
});

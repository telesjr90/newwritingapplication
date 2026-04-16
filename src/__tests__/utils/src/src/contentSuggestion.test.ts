import { getContentSuggestions } from './contentSuggestion';

describe('Content Suggestion', () => {
    it('should return suggestions for a given keyword', async () => {
        const keyword = 'Harry';
        const suggestions = await getContentSuggestions(keyword);

        expect(suggestions).toBeInstanceOf(Array);
        expect(suggestions.length).toBeGreaterThan(0); // Assuming there are suggestions for the keyword
    });
}); 
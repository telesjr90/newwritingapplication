"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const contentSuggestion_1 = require("./contentSuggestion");
describe('Content Suggestion', () => {
    it('should return suggestions for a given keyword', async () => {
        const keyword = 'Harry';
        const suggestions = await (0, contentSuggestion_1.getContentSuggestions)(keyword);
        expect(suggestions).toBeInstanceOf(Array);
        expect(suggestions.length).toBeGreaterThan(0); // Assuming there are suggestions for the keyword
    });
});

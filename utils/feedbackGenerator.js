"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CharacterFeedbackGenerator = void 0;
class CharacterFeedbackGenerator {
    generateSuggestions(analysis) {
        const suggestions = [];
        // Check character arc
        const arcSuggestions = this.generateArcSuggestions(analysis);
        suggestions.push(...arcSuggestions);
        // Check motivations
        const motivationSuggestions = this.generateMotivationSuggestions(analysis);
        suggestions.push(...motivationSuggestions);
        // Check relationships
        const relationshipSuggestions = this.generateRelationshipSuggestions(analysis);
        suggestions.push(...relationshipSuggestions);
        return this.prioritizeSuggestions(suggestions);
    }
    generateArcSuggestions(analysis) {
        const suggestions = [];
        const arcStrength = this.evaluateArcStrength(analysis);
        if (arcStrength < 0.5) {
            suggestions.push({
                type: 'arc',
                suggestion: CharacterFeedbackGenerator.ARC_TEMPLATES.flat,
                priority: 'high',
                context: 'Character Development'
            });
        }
        return suggestions;
    }
    prioritizeSuggestions(suggestions) {
        return suggestions.sort((a, b) => {
            const priorityMap = { high: 3, medium: 2, low: 1 };
            return priorityMap[b.priority] - priorityMap[a.priority];
        });
    }
}
exports.CharacterFeedbackGenerator = CharacterFeedbackGenerator;
CharacterFeedbackGenerator.ARC_TEMPLATES = {
    flat: 'Character shows limited growth. Consider adding more challenging situations that force change.',
    incomplete: 'Character arc begins well but doesn\'t reach a satisfying conclusion.',
    strong: 'Character demonstrates clear and meaningful development throughout the story.'
};

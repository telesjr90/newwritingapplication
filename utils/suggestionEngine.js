"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuggestionEngine = void 0;
class SuggestionEngine {
    constructor() {
        this.templates = this.loadTemplates();
        this.patternMatcher = new PatternMatcher();
        this.contextEvaluator = new ContextEvaluator();
    }
    async generateCharacterSuggestions(story, context) {
        const suggestions = [];
        const characters = story.getCharacters();
        for (const character of characters) {
            const arc = context.characterArcs.get(character.id);
            if (this.needsCharacterDevelopment(character, arc)) {
                suggestions.push(...await this.createCharacterDevelopmentSuggestions(character, arc, context));
            }
            if (this.needsRelationshipDevelopment(character, story)) {
                suggestions.push(...this.createRelationshipSuggestions(character, story, context));
            }
        }
        return this.filterAndRankSuggestions(suggestions, context);
    }
    async createCharacterDevelopmentSuggestions(character, arc, context) {
        const templates = this.templates.get('character_development') || [];
        const suggestions = [];
        for (const template of templates) {
            if (this.contextEvaluator.isTemplateApplicable(template, character, context)) {
                suggestions.push(await this.applySuggestionTemplate(template, character, context));
            }
        }
        return suggestions;
    }
    filterAndRankSuggestions(suggestions, context) {
        return suggestions
            .filter(suggestion => this.isSuggestionRelevant(suggestion, context))
            .sort((a, b) => this.calculateRelevanceScore(b, context) -
            this.calculateRelevanceScore(a, context));
    }
}
exports.SuggestionEngine = SuggestionEngine;

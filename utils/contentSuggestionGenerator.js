"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContentSuggestionGenerator = void 0;
class ContentSuggestionGenerator {
    constructor() {
        this.contextAnalyzer = new ContextAnalyzer();
        this.suggestionEngine = new SuggestionEngine();
        this.prioritizer = new SuggestionPrioritizer();
        this.impactAnalyzer = new ImpactAnalyzer();
    }
    async generateSuggestions(story, currentContext) {
        const context = await this.analyzeContext(story, currentContext);
        const suggestions = await this.createSuggestions(story, context);
        const priorities = this.prioritizeSuggestions(suggestions, context);
        return {
            suggestions,
            metadata: this.generateMetadata(suggestions),
            context,
            priorities
        };
    }
    async analyzeContext(story, currentContext) {
        return {
            storyPhase: this.contextAnalyzer.determinePhase(story),
            currentThemes: await this.contextAnalyzer.identifyThemes(story),
            openPlotThreads: this.contextAnalyzer.findOpenThreads(story),
            characterArcs: await this.contextAnalyzer.analyzeCharacterArcs(story),
            narrativeGoals: this.contextAnalyzer.extractGoals(currentContext)
        };
    }
    async createSuggestions(story, context) {
        const suggestions = [];
        suggestions.push(...await this.generateCharacterSuggestions(story, context));
        suggestions.push(...await this.generatePlotSuggestions(story, context));
        suggestions.push(...await this.generateThemeSuggestions(story, context));
        suggestions.push(...this.generatePacingSuggestions(story, context));
        return suggestions.map(suggestion => ({
            ...suggestion,
            impact: this.impactAnalyzer.analyzeImpact(suggestion, context),
            implementation: this.createImplementationGuide(suggestion)
        }));
    }
    prioritizeSuggestions(suggestions, context) {
        return this.prioritizer.prioritize(suggestions, context);
    }
}
exports.ContentSuggestionGenerator = ContentSuggestionGenerator;

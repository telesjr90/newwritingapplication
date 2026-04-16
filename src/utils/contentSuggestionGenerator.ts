import {
    ContentSuggestionSystem,
    ContentSuggestion,
    SuggestionContext,
    SuggestionPriorities
} from '@/utils/types/contentSuggestion';

export class ContentSuggestionGenerator {
    private contextAnalyzer: ContextAnalyzer;
    private suggestionEngine: SuggestionEngine;
    private prioritizer: SuggestionPrioritizer;
    private impactAnalyzer: ImpactAnalyzer;

    constructor() {
        this.contextAnalyzer = new ContextAnalyzer();
        this.suggestionEngine = new SuggestionEngine();
        this.prioritizer = new SuggestionPrioritizer();
        this.impactAnalyzer = new ImpactAnalyzer();
    }

    async generateSuggestions(
        story: Story,
        currentContext: StoryContext
    ): Promise<ContentSuggestionSystem> {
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

    private async analyzeContext(
        story: Story,
        currentContext: StoryContext
    ): Promise<SuggestionContext> {
        return {
            storyPhase: this.contextAnalyzer.determinePhase(story),
            currentThemes: await this.contextAnalyzer.identifyThemes(story),
            openPlotThreads: this.contextAnalyzer.findOpenThreads(story),
            characterArcs: await this.contextAnalyzer.analyzeCharacterArcs(story),
            narrativeGoals: this.contextAnalyzer.extractGoals(currentContext)
        };
    }

    private async createSuggestions(
        story: Story,
        context: SuggestionContext
    ): Promise<ContentSuggestion[]> {
        const suggestions: ContentSuggestion[] = [];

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

    private prioritizeSuggestions(
        suggestions: ContentSuggestion[],
        context: SuggestionContext
    ): SuggestionPriorities {
        return this.prioritizer.prioritize(suggestions, context);
    }
} 

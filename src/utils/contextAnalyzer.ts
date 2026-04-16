import {
    StoryContextAnalysis,
    NarrativeContext,
    ThematicContext,
    StructuralContext,
    CharacterContext
} from '@/utils/types/contextAnalysis';

export class ContextAnalyzer {
    private narrativeAnalyzer: NarrativeAnalyzer;
    private thematicAnalyzer: ThematicAnalyzer;
    private structuralAnalyzer: StructuralAnalyzer;
    private characterContextAnalyzer: CharacterContextAnalyzer;

    constructor() {
        this.narrativeAnalyzer = new NarrativeAnalyzer();
        this.thematicAnalyzer = new ThematicAnalyzer();
        this.structuralAnalyzer = new StructuralAnalyzer();
        this.characterContextAnalyzer = new CharacterContextAnalyzer();
    }

    async analyzeContext(story: Story): Promise<StoryContextAnalysis> {
        const [narrative, thematic, structural, character] = await Promise.all([
            this.analyzeNarrativeContext(story),
            this.analyzeThematicContext(story),
            this.analyzeStructuralContext(story),
            this.analyzeCharacterContext(story)
        ]);

        return {
            narrative,
            thematic,
            structural,
            character
        };
    }

    private async analyzeNarrativeContext(story: Story): Promise<NarrativeContext> {
        const phase = await this.narrativeAnalyzer.analyzePhase(story);
        const threads = await this.narrativeAnalyzer.analyzeThreads(story);
        const pacing = this.narrativeAnalyzer.analyzePacing(story);

        return {
            phase,
            threads,
            pacing
        };
    }

    private async analyzeThematicContext(story: Story): Promise<ThematicContext> {
        const themes = await this.thematicAnalyzer.identifyThemes(story);
        const development = this.thematicAnalyzer.analyzeThemeDevelopment(themes);
        const conflicts = await this.thematicAnalyzer.analyzeThematicConflicts(story);

        return {
            themes,
            development,
            conflicts
        };
    }
} 

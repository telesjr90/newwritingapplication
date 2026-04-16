export class ThematicAnalyzer {
    private themeDetector: ThemeDetector;
    private relationshipMapper: ThemeRelationshipMapper;
    private evolutionTracker: ThemeEvolutionTracker;

    constructor() {
        this.themeDetector = new ThemeDetector();
        this.relationshipMapper = new ThemeRelationshipMapper();
        this.evolutionTracker = new ThemeEvolutionTracker();
    }

    async identifyThemes(story: Story): Promise<ThemeAnalysis> {
        const allThemes = await this.themeDetector.detectThemes(story);
        const relationships = this.relationshipMapper.mapRelationships(allThemes);
        
        return {
            primary: this.categorizePrimaryThemes(allThemes),
            secondary: this.categorizeSecondaryThemes(allThemes),
            emerging: await this.detectEmergingThemes(story),
            relationships
        };
    }

    private async detectEmergingThemes(story: Story): Promise<Theme[]> {
        const recentScenes = story.getRecentScenes();
        const potentialThemes = await this.themeDetector
            .detectPotentialThemes(recentScenes);
        
        return potentialThemes
            .filter(theme => this.isEmergingTheme(theme, story))
            .map(theme => this.enrichThemeData(theme, story));
    }

    private analyzeThemeDevelopment(
        themes: ThemeAnalysis
    ): ThemeDevelopment {
        const strength = new Map<string, number>();
        const consistency = new Map<string, number>();
        const evolution: ThemeEvolution[] = [];

        for (const theme of [...themes.primary, ...themes.secondary]) {
            strength.set(theme.id, this.calculateThemeStrength(theme));
            consistency.set(theme.id, this.evaluateConsistency(theme));
            evolution.push(this.trackThemeEvolution(theme));
        }

        return { strength, consistency, evolution };
    }

    private async analyzeThematicConflicts(
        story: Story
    ): Promise<ThematicConflicts> {
        const conflicts = await this.identifyThematicConflicts(story);
        const resolutions = this.analyzeThematicResolutions(conflicts);

        return {
            thematic: conflicts,
            resolution: resolutions
        };
    }
} 
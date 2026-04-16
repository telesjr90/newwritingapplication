"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextAnalyzer = void 0;
class ContextAnalyzer {
    constructor() {
        this.narrativeAnalyzer = new NarrativeAnalyzer();
        this.thematicAnalyzer = new ThematicAnalyzer();
        this.structuralAnalyzer = new StructuralAnalyzer();
        this.characterContextAnalyzer = new CharacterContextAnalyzer();
    }
    async analyzeContext(story) {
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
    async analyzeNarrativeContext(story) {
        const phase = await this.narrativeAnalyzer.analyzePhase(story);
        const threads = await this.narrativeAnalyzer.analyzeThreads(story);
        const pacing = this.narrativeAnalyzer.analyzePacing(story);
        return {
            phase,
            threads,
            pacing
        };
    }
    async analyzeThematicContext(story) {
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
exports.ContextAnalyzer = ContextAnalyzer;

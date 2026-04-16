"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThematicAnalyzer = void 0;
class ThematicAnalyzer {
    constructor() {
        this.themeDetector = new ThemeDetector();
        this.relationshipMapper = new ThemeRelationshipMapper();
        this.evolutionTracker = new ThemeEvolutionTracker();
    }
    async identifyThemes(story) {
        const allThemes = await this.themeDetector.detectThemes(story);
        const relationships = this.relationshipMapper.mapRelationships(allThemes);
        return {
            primary: this.categorizePrimaryThemes(allThemes),
            secondary: this.categorizeSecondaryThemes(allThemes),
            emerging: await this.detectEmergingThemes(story),
            relationships
        };
    }
    async detectEmergingThemes(story) {
        const recentScenes = story.getRecentScenes();
        const potentialThemes = await this.themeDetector
            .detectPotentialThemes(recentScenes);
        return potentialThemes
            .filter(theme => this.isEmergingTheme(theme, story))
            .map(theme => this.enrichThemeData(theme, story));
    }
    analyzeThemeDevelopment(themes) {
        const strength = new Map();
        const consistency = new Map();
        const evolution = [];
        for (const theme of [...themes.primary, ...themes.secondary]) {
            strength.set(theme.id, this.calculateThemeStrength(theme));
            consistency.set(theme.id, this.evaluateConsistency(theme));
            evolution.push(this.trackThemeEvolution(theme));
        }
        return { strength, consistency, evolution };
    }
    async analyzeThematicConflicts(story) {
        const conflicts = await this.identifyThematicConflicts(story);
        const resolutions = this.analyzeThematicResolutions(conflicts);
        return {
            thematic: conflicts,
            resolution: resolutions
        };
    }
}
exports.ThematicAnalyzer = ThematicAnalyzer;

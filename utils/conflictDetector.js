"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConflictDetector = void 0;
const emotionAnalyzer_1 = require("./emotionAnalyzer");
class ConflictDetector {
    constructor() {
        this.emotionAnalyzer = new emotionAnalyzer_1.EmotionAnalyzer();
        this.patternMatcher = new ConflictPatternMatcher();
        this.dramaticaMapper = new DramaticaConflictMapper();
    }
    async detectConflicts(text) {
        const scenes = await this.parseScenes(text);
        const conflicts = await this.identifyConflicts(scenes);
        const patterns = this.analyzeConflictPatterns(conflicts);
        const resolutions = await this.trackResolutions(conflicts, scenes);
        return {
            conflicts,
            patterns,
            resolutions,
            metrics: this.calculateConflictMetrics(conflicts, patterns, resolutions)
        };
    }
    async identifyConflicts(scenes) {
        const conflicts = [];
        for (const scene of scenes) {
            const sceneConflicts = await this.analyzeSceneConflicts(scene);
            for (const conflict of sceneConflicts) {
                const existingConflict = conflicts.find(c => this.isRelatedConflict(c, conflict));
                if (existingConflict) {
                    this.updateExistingConflict(existingConflict, conflict);
                }
                else {
                    conflicts.push(this.initializeNewConflict(conflict));
                }
            }
        }
        return conflicts;
    }
    async analyzeSceneConflicts(scene) {
        const dialogueConflicts = await this.analyzeDialogueConflicts(scene);
        const actionConflicts = await this.analyzeActionConflicts(scene);
        const internalConflicts = await this.detectInternalConflicts(scene);
        return this.mergeConflicts([
            ...dialogueConflicts,
            ...actionConflicts,
            ...internalConflicts
        ]);
    }
    async trackResolutions(conflicts, scenes) {
        return conflicts.map(conflict => {
            const resolution = this.findResolution(conflict, scenes);
            const impact = this.assessResolutionImpact(resolution, conflict);
            return {
                conflictId: conflict.id,
                type: this.determineResolutionType(resolution),
                quality: this.evaluateResolutionQuality(resolution),
                impact,
                consequences: this.identifyConsequences(resolution, scenes)
            };
        });
    }
}
exports.ConflictDetector = ConflictDetector;

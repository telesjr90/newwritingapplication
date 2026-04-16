"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResolutionAnalyzer = void 0;
const emotionAnalyzer_1 = require("./emotionAnalyzer");
const characterDevelopmentAnalyzer_1 = require("./characterDevelopmentAnalyzer");
class ResolutionAnalyzer {
    constructor() {
        this.emotionAnalyzer = new emotionAnalyzer_1.EmotionAnalyzer();
        this.characterAnalyzer = new characterDevelopmentAnalyzer_1.CharacterDevelopmentAnalyzer();
        this.patternRecognizer = new ResolutionPatternRecognizer();
    }
    async analyzeResolution(conflict, scenes, characters) {
        const resolution = await this.identifyResolution(conflict, scenes);
        const pathway = await this.analyzePathway(resolution, scenes);
        const impact = await this.analyzeImpact(resolution, characters);
        const patterns = this.identifyPatterns(resolution, pathway);
        return {
            resolution,
            pathway,
            impact,
            patterns,
            metrics: this.calculateMetrics(resolution, pathway, impact, patterns)
        };
    }
    async identifyResolution(conflict, scenes) {
        const resolutionScenes = this.findResolutionScenes(conflict, scenes);
        const method = this.determineResolutionMethod(resolutionScenes);
        const participants = await this.identifyParticipants(resolutionScenes);
        return {
            id: generateUniqueId(),
            conflictId: conflict.id,
            type: this.categorizeResolution(method, participants),
            method,
            participants,
            outcome: await this.analyzeOutcome(resolutionScenes, participants)
        };
    }
    async analyzePathway(resolution, scenes) {
        const stages = await this.identifyStages(resolution, scenes);
        const obstacles = this.identifyObstacles(stages);
        return {
            stages,
            duration: this.calculateDuration(stages),
            complexity: this.evaluateComplexity(stages, obstacles),
            effectiveness: this.evaluateEffectiveness(stages, resolution),
            obstacles
        };
    }
    async analyzeImpact(resolution, characters) {
        return {
            immediate: await this.analyzeImmediateImpact(resolution),
            longTerm: this.predictLongTermImpact(resolution),
            characterGrowth: await this.analyzeCharacterGrowth(resolution, characters),
            storyProgression: this.analyzeStoryProgression(resolution)
        };
    }
    async analyzeCharacterGrowth(resolution, characters) {
        return Promise.all(resolution.participants.map(async (participant) => {
            const character = characters.find(c => c.id === participant.characterId);
            if (!character)
                return null;
            const beforeState = await this.characterAnalyzer
                .analyzeCharacterState(character, 'before_resolution');
            const afterState = await this.characterAnalyzer
                .analyzeCharacterState(character, 'after_resolution');
            return {
                characterId: character.id,
                growthAreas: this.identifyGrowthAreas(beforeState, afterState),
                transformationScore: this.calculateTransformation(beforeState, afterState),
                impactOnArc: this.evaluateArcImpact(character, resolution)
            };
        })).then(results => results.filter(Boolean));
    }
}
exports.ResolutionAnalyzer = ResolutionAnalyzer;

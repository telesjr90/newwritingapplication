import { 
    ResolutionAnalysis,
    Resolution,
    ResolutionPathway,
    ResolutionImpact
} from '@/utils/types/resolutionAnalysis';
import { EmotionAnalyzer } from '@/utils/emotionAnalyzer';
import { CharacterDevelopmentAnalyzer } from '@/utils/characterDevelopmentAnalyzer';

export class ResolutionAnalyzer {
    private emotionAnalyzer: EmotionAnalyzer;
    private characterAnalyzer: CharacterDevelopmentAnalyzer;
    private patternRecognizer: ResolutionPatternRecognizer;

    constructor() {
        this.emotionAnalyzer = new EmotionAnalyzer();
        this.characterAnalyzer = new CharacterDevelopmentAnalyzer();
        this.patternRecognizer = new ResolutionPatternRecognizer();
    }

    async analyzeResolution(
        conflict: Conflict,
        scenes: Scene[],
        characters: Character[]
    ): Promise<ResolutionAnalysis> {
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

    private async identifyResolution(
        conflict: Conflict,
        scenes: Scene[]
    ): Promise<Resolution> {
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

    private async analyzePathway(
        resolution: Resolution,
        scenes: Scene[]
    ): Promise<ResolutionPathway> {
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

    private async analyzeImpact(
        resolution: Resolution,
        characters: Character[]
    ): Promise<ResolutionImpact> {
        return {
            immediate: await this.analyzeImmediateImpact(resolution),
            longTerm: this.predictLongTermImpact(resolution),
            characterGrowth: await this.analyzeCharacterGrowth(resolution, characters),
            storyProgression: this.analyzeStoryProgression(resolution)
        };
    }

    private async analyzeCharacterGrowth(
        resolution: Resolution,
        characters: Character[]
    ): Promise<CharacterGrowthImpact[]> {
        return Promise.all(resolution.participants.map(async participant => {
            const character = characters.find(c => c.id === participant.characterId);
            if (!character) {return null;}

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
        })).then(results => results.filter(Boolean) as CharacterGrowthImpact[]);
    }
} 

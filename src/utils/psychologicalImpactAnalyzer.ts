import {
    PsychologicalImpact,
    EmotionalImpactMetrics,
    CognitiveImpactMetrics,
    BehavioralImpactMetrics,
    SocialImpactMetrics,
    AudienceImpactMetrics
} from '@/utils/types/psychologicalImpact';

export class PsychologicalImpactAnalyzer {
    private emotionTracker: EmotionTracker;
    private cognitiveAnalyzer: CognitiveAnalyzer;
    private behaviorAnalyzer: BehaviorAnalyzer;
    private socialDynamicsAnalyzer: SocialDynamicsAnalyzer;
    private audienceResponseAnalyzer: AudienceResponseAnalyzer;

    constructor() {
        this.emotionTracker = new EmotionTracker();
        this.cognitiveAnalyzer = new CognitiveAnalyzer();
        this.behaviorAnalyzer = new BehaviorAnalyzer();
        this.socialDynamicsAnalyzer = new SocialDynamicsAnalyzer();
        this.audienceResponseAnalyzer = new AudienceResponseAnalyzer();
    }

    async analyzePsychologicalImpact(
        resolution: Resolution,
        character: Character,
        context: StoryContext
    ): Promise<PsychologicalImpact> {
        return {
            emotional: await this.analyzeEmotionalImpact(resolution, character),
            cognitive: await this.analyzeCognitiveImpact(resolution, character),
            behavioral: await this.analyzeBehavioralImpact(resolution, character),
            social: await this.analyzeSocialImpact(resolution, character, context),
            audience: this.predictAudienceImpact(resolution, character)
        };
    }

    private async analyzeEmotionalImpact(
        resolution: Resolution,
        character: Character
    ): Promise<EmotionalImpactMetrics> {
        const emotionalStates = await this.emotionTracker
            .trackEmotionalStates(character, resolution);
        
        return {
            states: this.analyzeEmotionalTransitions(emotionalStates),
            intensity: this.calculateEmotionalIntensity(emotionalStates),
            valence: this.analyzeEmotionalValence(emotionalStates),
            complexity: this.evaluateEmotionalComplexity(emotionalStates)
        };
    }

    private async analyzeCognitiveImpact(
        resolution: Resolution,
        character: Character
    ): Promise<CognitiveImpactMetrics> {
        const cognitiveChanges = await this.cognitiveAnalyzer
            .trackCognitiveChanges(character, resolution);

        return {
            awareness: this.evaluateAwareness(cognitiveChanges),
            growth: this.analyzeCognitiveGrowth(cognitiveChanges),
            decisionMaking: this.evaluateDecisionMaking(cognitiveChanges),
            beliefs: this.analyzeBeliefChanges(cognitiveChanges)
        };
    }

    private async analyzeBehavioralImpact(
        resolution: Resolution,
        character: Character
    ): Promise<BehavioralImpactMetrics> {
        const behaviors = await this.behaviorAnalyzer
            .trackBehaviors(character, resolution);

        return {
            patterns: this.analyzeBehaviorPatterns(behaviors),
            adaptation: this.evaluateAdaptation(behaviors),
            responses: this.analyzeResponses(behaviors)
        };
    }
} 

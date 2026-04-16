import { 
    CharacterFeedback, 
    OverallFeedback, 
    DevelopmentFeedback 
} from '@/utils/types/characterFeedback';
import { CharacterAnalysis } from '@/utils/types/characters';
import { CharacterDevelopmentAnalyzer } from '@/utils/utils/characterDevelopmentAnalyzer';

export class EnhancedCharacterAnalyzer {
    private nlp: NLPProcessor;
    private dramaticaStructure: DramaticaStoryStructure;
    private developmentAnalyzer: CharacterDevelopmentAnalyzer;

    constructor(dramaticaStructure: DramaticaStoryStructure) {
        this.dramaticaStructure = dramaticaStructure;
        this.nlp = new NLPProcessor();
        this.developmentAnalyzer = new CharacterDevelopmentAnalyzer();
    }

    async analyzeWithFeedback(text: string): Promise<CharacterAnalysis & CharacterFeedback> {
        const basicAnalysis = await this.analyzeCharacter(text);
        const developmentAnalysis = await this.developmentAnalyzer
            .analyzeCharacterDevelopment(text, basicAnalysis.name);

        const feedback = await this.generateCharacterFeedback(
            basicAnalysis,
            developmentAnalysis,
            text
        );

        return {
            ...basicAnalysis,
            ...feedback,
            development: developmentAnalysis
        };
    }

    private async generateCharacterFeedback(
        analysis: CharacterAnalysis,
        developmentAnalysis: CharacterDevelopmentAnalysis,
        text: string
    ): Promise<CharacterFeedback> {
        return {
            character: analysis.name,
            overall: await this.generateOverallFeedback(analysis),
            development: developmentAnalysis,
            relationships: await this.analyzeRelationships(analysis),
            suggestions: this.generateSuggestions(analysis)
        };
    }

    private async generateOverallFeedback(analysis: CharacterAnalysis): Promise<OverallFeedback> {
        const consistencyScore = this.evaluateConsistency(analysis);
        const characterStrengths = this.identifyStrengths(analysis);
        const characterWeaknesses = this.identifyWeaknesses(analysis);

        return {
            score: this.calculateOverallScore(analysis),
            strengths: characterStrengths,
            weaknesses: characterWeaknesses,
            consistencyIssues: this.findConsistencyIssues(analysis)
        };
    }

    private async analyzeDevelopment(
        analysis: CharacterAnalysis,
        text: string
    ): Promise<DevelopmentFeedback> {
        const scenes = await this.extractCharacterScenes(text, analysis.name);
        const arcProgress = this.calculateArcProgress(scenes, analysis);

        return {
            arcProgress,
            keyMoments: this.identifyKeyMoments(scenes, analysis),
            missingElements: this.findMissingElements(analysis)
        };
    }
} 

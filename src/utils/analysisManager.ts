import { FrameworkIntegrator } from '@/utils/frameworkIntegration';
import { CustomNarrativeFramework } from '@/utils/types/customNarrativeFramework';
import { DramaticaAnalysis } from '@/utils/types/dramatica';

export class AnalysisManager {
    private frameworkIntegrator?: FrameworkIntegrator;

    constructor(customFramework?: CustomNarrativeFramework) {
        if (customFramework) {
            this.frameworkIntegrator = new FrameworkIntegrator(customFramework);
        }
    }

    async analyzeText(text: string): Promise<DramaticaAnalysis> {
        // Perform standard Dramatica analysis
        const standardAnalysis = await this.performStandardAnalysis(text);

        if (this.frameworkIntegrator) {
            // Integrate custom framework analysis
            const customAnalysis = await this.performCustomAnalysis(text);
            return this.mergeAnalyses(standardAnalysis, customAnalysis);
        }

        return standardAnalysis;
    }

    private async performCustomAnalysis(text: string): Promise<any> {
        // Analyze text using custom framework rules
        const customResults = await this.analyzeWithCustomRules(text);
        
        // Translate to Dramatica concepts
        return this.frameworkIntegrator!.translateToDramatica(customResults);
    }

    private async mergeAnalyses(
        dramatica: DramaticaAnalysis,
        custom: DramaticaAnalysis
    ): Promise<DramaticaAnalysis> {
        return {
            throughlines: this.mergeThroughlines(dramatica.throughlines, custom.throughlines),
            storyPoints: this.mergeStoryPoints(dramatica.storyPoints, custom.storyPoints),
            validation: await this.validateMergedAnalysis(dramatica, custom)
        };
    }
} 

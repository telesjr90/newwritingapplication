import { logger } from '@/features/ai/services/logging/logger';
import { performanceDecorator } from '@/features/ai/services/monitoring/performance';
import type {
  AnalysisRequest,
  AnalysisResponse,
  AnalysisStage,
  DomainAnalysisResult,
  DramaticaAnalysis,
  DramaticElement,
  StoryDomain,
  StoryStructure,
  StoryTheme,
} from '@/features/ai/services/types/analysis';
import { CharacterAnalyzer } from '@/features/ai/services/CharacterAnalyzer';
import { StructureAnalyzer } from '@/features/ai/services/StructureAnalyzer';
import { ThematicAnalyzer } from '@/features/ai/services/ThematicAnalyzer';
import { ThroughlineAnalyzer } from '@/features/ai/services/ThroughlineAnalyzer';

export class DramaticaEngine {
  private readonly throughlineAnalyzer: ThroughlineAnalyzer;
  private readonly structureAnalyzer: StructureAnalyzer;
  private readonly characterAnalyzer: CharacterAnalyzer;
  private readonly thematicAnalyzer: ThematicAnalyzer;

  constructor() {
    this.throughlineAnalyzer = new ThroughlineAnalyzer();
    this.structureAnalyzer = new StructureAnalyzer();
    this.characterAnalyzer = new CharacterAnalyzer();
    this.thematicAnalyzer = new ThematicAnalyzer();
  }

  @performanceDecorator('dramatica-analysis')
  public async analyze(request: AnalysisRequest): Promise<AnalysisResponse> {
    try {
      const startTime = Date.now();
      const { text, options = {} } = request;

      // Initialize progress
      let progress = {
        stage: 'initializing' as AnalysisStage,
        percent: 0,
        currentTask: 'Initializing analysis',
      };

      // Update progress for character analysis
      progress = {
        stage: 'analyzing' as AnalysisStage,
        percent: 25,
        currentTask: 'Analyzing characters',
      };

      // Analyze characters
      const [mainCharacter, impactCharacter] = await Promise.all([
        this.characterAnalyzer.analyzeMainCharacter(text, options),
        this.characterAnalyzer.analyzeImpactCharacter(text, options),
      ]);

      // Update progress for throughline analysis
      progress = {
        stage: 'analyzing' as AnalysisStage,
        percent: 50,
        currentTask: 'Analyzing throughlines',
      };

      // Analyze throughlines and structure
      const [throughlines, structure] = await Promise.all([
        this.analyzeThroughlines(text),
        this.analyzeStructure(text),
      ]);

      // Update progress for theme analysis
      progress = {
        stage: 'analyzing' as AnalysisStage,
        percent: 75,
        currentTask: 'Analyzing themes',
      };

      // Analyze themes and domains
      const [theme, domainAnalysis] = await Promise.all([
        this.thematicAnalyzer.analyzeThemes(text),
        this.analyzeDomains(text),
      ]);

      const domains = {
        overall: domainAnalysis.overallStoryDomain,
        mainCharacter: domainAnalysis.mainCharacterDomain,
        impactCharacter: domainAnalysis.impactCharacterDomain,
        relationship: domainAnalysis.subjectiveStoryDomain,
      };

      // Calculate confidence score
      const confidence = this.calculateConfidence({
        mainCharacter,
        impactCharacter,
        throughlines,
        structure,
        theme,
        domains,
      });

      // Update progress for completion
      progress = {
        stage: 'complete' as AnalysisStage,
        percent: 100,
        currentTask: 'Analysis complete',
      };

      const analysis: DramaticaAnalysis = {
        id: crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
        mainCharacter,
        impactCharacter,
        goal: this.extractGoal(text, structure),
        theme,
        structure,
        throughlines,
        domains,
        confidence,
      };

      return {
        analysis,
        progress,
      };
    } catch (error) {
      const analysisError =
        error instanceof Error ? error : new Error('Unknown error occurred');
      logger.error('Dramatica analysis failed', analysisError);
      return {
        analysis: null,
        progress: {
          stage: 'error' as AnalysisStage,
          percent: 0,
          currentTask: 'Analysis failed',
        },
        error: {
          code: 'ANALYSIS_FAILED',
          message: analysisError.message,
          details: analysisError,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  private async analyzeThroughlines(text: string) {
    return this.throughlineAnalyzer.analyze(text);
  }

  private async analyzeStructure(text: string): Promise<StoryStructure> {
    return this.structureAnalyzer.analyze(text);
  }

  private async analyzeDomains(text: string): Promise<DomainAnalysisResult> {
    const mainCharacterDomain = await this.throughlineAnalyzer.analyzeDomain(
      text,
      'main'
    );
    const impactCharacterDomain = await this.throughlineAnalyzer.analyzeDomain(
      text,
      'impact'
    );
    const overallStoryDomain = await this.throughlineAnalyzer.analyzeDomain(
      text,
      'overall'
    );
    const subjectiveStoryDomain = await this.throughlineAnalyzer.analyzeDomain(
      text,
      'subjective'
    );
    const thematicElements = await this.thematicAnalyzer.extractElements(text);

    return {
      mainCharacterDomain,
      impactCharacterDomain,
      overallStoryDomain,
      subjectiveStoryDomain,
      thematicElements,
      confidence: this.calculateDomainConfidence([
        mainCharacterDomain,
        impactCharacterDomain,
        overallStoryDomain,
        subjectiveStoryDomain,
      ]),
    };
  }

  private calculateConfidence(analysis: Partial<DramaticaAnalysis>): number {
    const weights = {
      characters: 0.3,
      throughlines: 0.2,
      structure: 0.2,
      theme: 0.15,
      domains: 0.15,
    };

    const scores = {
      characters:
        ((analysis.mainCharacter?.confidence || 0) +
          (analysis.impactCharacter?.confidence || 0)) /
        2,
      throughlines: this.calculateThroughlineConfidence(analysis.throughlines),
      structure: analysis.structure?.analysis?.coherence || 0,
      theme: this.calculateThemeConfidence(analysis.theme),
      domains: this.calculateDomainConfidence(
        Object.values(analysis.domains || {})
      ),
    };

    return Object.entries(weights).reduce(
      (total, [key, weight]) =>
        total + scores[key as keyof typeof scores] * weight,
      0
    );
  }

  private calculateThroughlineConfidence(
    throughlines?: DramaticaAnalysis['throughlines']
  ): number {
    if (!throughlines) {return 0;}
    const validThroughlines =
      Object.values(throughlines).filter(Boolean).length;
    return validThroughlines / 4; // 4 is the expected number of throughlines
  }

  private calculateThemeConfidence(theme?: StoryTheme): number {
    if (!theme) {return 0;}
    const requiredFields = ['issue', 'counterpoint', 'problem', 'solution'];
    const validFields = requiredFields.filter(field =>
      Boolean(theme[field as keyof StoryTheme])
    ).length;
    return validFields / requiredFields.length;
  }

  private calculateDomainConfidence(domains: StoryDomain[]): number {
    if (!domains.length) {return 0;}
    return (
      domains.reduce(
        (sum, domain) => sum + (domain?.elements?.length || 0),
        0
      ) /
      (domains.length * 5)
    ); // Expecting ~5 elements per domain
  }

  private extractGoal(text: string, structure: StoryStructure) {
    const goalElement = structure.dramaticElements.find(
      (e: DramaticElement) => e.type === 'goal'
    );
    return {
      description: goalElement?.description || '',
      requirements: structure.dramaticElements
        .filter((e: DramaticElement) => e.type === 'requirement')
        .map((e: DramaticElement) => e.description),
      consequences: structure.dramaticElements
        .filter((e: DramaticElement) => e.type === 'consequence')
        .map((e: DramaticElement) => e.description),
      costs: structure.dramaticElements
        .filter((e: DramaticElement) => e.type === 'cost')
        .map((e: DramaticElement) => e.description),
      dividends: structure.dramaticElements
        .filter((e: DramaticElement) => e.type === 'dividend')
        .map((e: DramaticElement) => e.description),
      prerequisites: structure.dramaticElements
        .filter((e: DramaticElement) => e.type === 'prerequisite')
        .map((e: DramaticElement) => e.description),
    };
  }
}

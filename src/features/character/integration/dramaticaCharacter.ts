import { DramaticaAnalysis } from '@/automation/types/dramatica.js';
import { createLogger } from '@/utils/logger';
import {
  AnalysisResult,
  CharacterAnalysisService,
  CharacterArc,
} from '../services/characterAnalysis.js';

const logger = createLogger('DramaticaCharacterIntegration');

export interface DramaticaCharacterConfig {
  minConfidence: number;
  requireAllElements: boolean;
  validateRelationships: boolean;
}

export class DramaticaCharacterIntegration {
  private config: DramaticaCharacterConfig;
  private analysisService: CharacterAnalysisService;

  constructor(config: DramaticaCharacterConfig) {
    this.config = config;
    this.analysisService = new CharacterAnalysisService({
      minPoints: 4, // Minimum for Dramatica's 4-act structure
      requireResolution: true,
      trackRelationships: config.validateRelationships,
      minConfidence: config.minConfidence,
      minGrowth: 0.3,
    });
  }

  async integrateAnalysis(analysis: DramaticaAnalysis): Promise<AnalysisResult> {
    logger.info('Starting Dramatica character integration', {
      characterCount: analysis.characters.length,
    });

    try {
      // Convert Dramatica characters to character arcs
      const characterArcs = new Map(
        analysis.characters.map(character => [
          character.id,
          { arc: this.mapCharacterToDramaticaArc(character, analysis) },
        ])
      );

      // Analyze character arcs
      const result = await this.analysisService.analyzeCharacters(characterArcs);

      // Validate Dramatica-specific elements
      this.validateDramaticaElements(result, analysis);

      logger.info('Dramatica character integration complete', {
        arcCount: result.arcs.size,
        issueCount: result.issues.length,
      });

      return result;
    } catch (error) {
      logger.error('Dramatica character integration failed', { error });
      throw error;
    }
  }

  private mapCharacterToDramaticaArc(
    character: DramaticaAnalysis['characters'][0],
    analysis: DramaticaAnalysis
  ): CharacterArc {
    // Map character points to arc points
    const points = character.throughline.signposts.map((signpost, index) => ({
      type: this.mapSignpostToPointType(index),
      position: index,
      description: signpost.description,
      confidence: signpost.confidence,
      growth: this.calculateSignpostGrowth(signpost, index),
      dramaticaElements: this.extractDramaticaElements(signpost),
    }));

    // Map character relationships
    const relationships = character.relationships.map(rel => ({
      targetCharacterId: rel.targetCharacterId,
      type: this.mapRelationshipType(rel.type),
      strength: rel.strength,
      development: rel.development,
    }));

    // Map character development
    const development = {
      startingState: {
        description: character.throughline.problem.description,
        dramaticaElements: [character.throughline.problem.element, character.throughline.approach],
      },
      endingState: {
        description: character.throughline.solution.description,
        dramaticaElements: [character.throughline.solution.element, character.throughline.resolve],
      },
      growth: this.calculateCharacterGrowth(character),
    };

    return {
      points,
      relationships,
      development,
    };
  }

  private mapSignpostToPointType(index: number): 'setup' | 'development' | 'crisis' | 'resolution' {
    switch (index) {
      case 0:
        return 'setup';
      case 1:
      case 2:
        return 'development';
      case 3:
        return 'crisis';
      case 4:
        return 'resolution';
      default:
        return 'development';
    }
  }

  private calculateSignpostGrowth(
    signpost: DramaticaAnalysis['characters'][0]['throughline']['signposts'][0],
    index: number
  ): number {
    const baseGrowth = index / 4; // 4 signposts in Dramatica
    const confidenceAdjustment = (signpost.confidence - 0.5) * 0.2;
    return Math.min(1, Math.max(0, baseGrowth + confidenceAdjustment));
  }

  private extractDramaticaElements(
    signpost: DramaticaAnalysis['characters'][0]['throughline']['signposts'][0]
  ): string[] {
    return [signpost.dramaticaElement, ...(signpost.additionalElements || [])].filter(
      element => element && element.trim().length > 0
    );
  }

  private mapRelationshipType(type: string): 'ally' | 'opponent' | 'mentor' | 'student' {
    switch (type.toLowerCase()) {
      case 'guardian':
      case 'mentor':
        return 'mentor';
      case 'contagonist':
      case 'antagonist':
        return 'opponent';
      case 'sidekick':
      case 'supporter':
        return 'ally';
      case 'student':
      case 'protege':
        return 'student';
      default:
        return 'ally';
    }
  }

  private calculateCharacterGrowth(character: DramaticaAnalysis['characters'][0]): number {
    const resolveChange = character.throughline.resolve === 'change' ? 0.3 : 0;
    const approachGrowth = character.throughline.approach === 'do-er' ? 0.2 : 0.1;
    const signpostProgression =
      character.throughline.signposts.reduce((sum, post) => sum + post.confidence, 0) /
      character.throughline.signposts.length;

    return Math.min(1, resolveChange + approachGrowth + signpostProgression);
  }

  private validateDramaticaElements(result: AnalysisResult, analysis: DramaticaAnalysis): void {
    if (!this.config.requireAllElements) {
      return;
    }

    for (const [characterId, arc] of result.arcs.entries()) {
      const character = analysis.characters.find(c => c.id === characterId);
      if (!character) {
        continue;
      }

      // Check for required Dramatica elements
      const requiredElements = [
        character.throughline.problem.element,
        character.throughline.solution.element,
        character.throughline.approach,
        character.throughline.resolve,
      ];

      const missingElements = requiredElements.filter(
        element =>
          !arc.development.startingState.dramaticaElements.includes(element) &&
          !arc.development.endingState.dramaticaElements.includes(element)
      );

      if (missingElements.length > 0) {
        result.issues.push({
          severity: 'warning',
          message: `Character ${characterId} is missing required Dramatica elements`,
          suggestions: [
            'Add the following elements: ' + missingElements.join(', '),
            'Review character throughline for completeness',
          ],
        });
      }
    }
  }
}

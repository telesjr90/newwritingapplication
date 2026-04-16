import { createLogger } from '@/utils/logger';

const logger = createLogger('CharacterAnalysisService');

export interface CharacterState {
  description: string;
  dramaticaElements: string[];
}

export interface CharacterDevelopment {
  startingState: CharacterState;
  endingState: CharacterState;
  growth: number;
}

export interface CharacterPoint {
  type: 'setup' | 'development' | 'crisis' | 'resolution';
  position: number;
  description: string;
  confidence: number;
  growth: number;
  dramaticaElements: string[];
}

export interface CharacterRelationship {
  targetCharacterId: string;
  type: 'ally' | 'opponent' | 'mentor' | 'student';
  strength: number;
  development: number;
}

export interface CharacterArc {
  points: CharacterPoint[];
  development: CharacterDevelopment;
  relationships: CharacterRelationship[];
}

export interface AnalysisIssue {
  severity: 'error' | 'warning';
  message: string;
  suggestions: string[];
}

export interface AnalysisMetrics {
  averageGrowth: number;
  relationshipDensity: number;
  arcCompletion: number;
  overallConfidence: number;
}

export interface AnalysisResult {
  arcs: Map<string, CharacterArc>;
  metrics: AnalysisMetrics;
  issues: AnalysisIssue[];
}

export interface CharacterAnalysisConfig {
  minPoints: number;
  requireResolution: boolean;
  trackRelationships: boolean;
  minConfidence: number;
  minGrowth: number;
}

export class CharacterAnalysisService {
  private config: CharacterAnalysisConfig;

  constructor(config: CharacterAnalysisConfig) {
    this.config = config;
  }

  async analyzeCharacters(characters: Map<string, { arc: CharacterArc }>): Promise<AnalysisResult> {
    logger.info('Starting character analysis', { characterCount: characters.size });

    const arcs = new Map<string, CharacterArc>();
    const issues: AnalysisIssue[] = [];

    // Process each character
    for (const [characterId, { arc }] of characters.entries()) {
      try {
        // Validate and process arc
        const processedArc = this.processCharacterArc(arc);
        arcs.set(characterId, processedArc);

        // Check for issues
        const arcIssues = this.validateArc(characterId, processedArc);
        issues.push(...arcIssues);
      } catch (error) {
        logger.error('Error processing character arc', { characterId, error });
        issues.push({
          severity: 'error',
          message: `Failed to process arc for character ${characterId}`,
          suggestions: [
            'Review character data for completeness',
            'Ensure all required fields are present',
          ],
        });
      }
    }

    // Calculate overall metrics
    const metrics = this.calculateMetrics(arcs);

    // Add relationship-based issues
    if (this.config.trackRelationships) {
      issues.push(...this.validateRelationships(arcs));
    }

    logger.info('Character analysis complete', {
      arcCount: arcs.size,
      issueCount: issues.length,
      metrics,
    });

    return { arcs, metrics, issues };
  }

  private processCharacterArc(arc: CharacterArc): CharacterArc {
    // Sort points by position
    const sortedPoints = [...arc.points].sort((a, b) => a.position - b.position);

    // Calculate growth for each point
    const processedPoints = sortedPoints.map((point, index) => ({
      ...point,
      growth: this.calculatePointGrowth(point, sortedPoints.slice(0, index)),
    }));

    // Update development metrics
    const development = {
      ...arc.development,
      growth: this.calculateOverallGrowth(processedPoints),
    };

    return {
      ...arc,
      points: processedPoints,
      development,
    };
  }

  private calculatePointGrowth(point: CharacterPoint, previousPoints: CharacterPoint[]): number {
    if (previousPoints.length === 0) {
      return 0;
    }

    const baseGrowth = point.position / (previousPoints.length + 1);
    const confidenceAdjustment = (point.confidence - 0.5) * 0.2;

    return Math.min(1, Math.max(0, baseGrowth + confidenceAdjustment));
  }

  private calculateOverallGrowth(points: CharacterPoint[]): number {
    if (points.length === 0) {
      return 0;
    }

    const growthValues = points.map(p => p.growth);
    return growthValues.reduce((sum, val) => sum + val, 0) / growthValues.length;
  }

  private validateArc(characterId: string, arc: CharacterArc): AnalysisIssue[] {
    const issues: AnalysisIssue[] = [];

    // Check minimum points
    if (arc.points.length < this.config.minPoints) {
      issues.push({
        severity: 'error',
        message: `Character ${characterId} has insufficient arc points`,
        suggestions: [
          `Add at least ${this.config.minPoints - arc.points.length} more development points`,
          'Ensure major character moments are captured',
        ],
      });
    }

    // Check for resolution
    if (this.config.requireResolution && !arc.points.some(p => p.type === 'resolution')) {
      issues.push({
        severity: 'warning',
        message: `Character ${characterId} lacks a resolution point`,
        suggestions: ['Add a resolution point to complete the character arc'],
      });
    }

    // Check confidence levels
    const lowConfidencePoints = arc.points.filter(p => p.confidence < this.config.minConfidence);
    if (lowConfidencePoints.length > 0) {
      issues.push({
        severity: 'warning',
        message: `Character ${characterId} has ${lowConfidencePoints.length} low-confidence points`,
        suggestions: [
          'Review and strengthen character development at these points',
          'Add more context or detail to increase confidence',
        ],
      });
    }

    return issues;
  }

  private validateRelationships(arcs: Map<string, CharacterArc>): AnalysisIssue[] {
    const issues: AnalysisIssue[] = [];

    for (const [characterId, arc] of arcs.entries()) {
      // Check for reciprocal relationships
      arc.relationships.forEach(rel => {
        const targetArc = arcs.get(rel.targetCharacterId);
        if (!targetArc) {
          issues.push({
            severity: 'warning',
            message: `Character ${characterId} has relationship with non-existent character ${rel.targetCharacterId}`,
            suggestions: ['Remove or update the invalid relationship'],
          });
        } else {
          const reciprocal = targetArc.relationships.find(r => r.targetCharacterId === characterId);
          if (!reciprocal) {
            issues.push({
              severity: 'warning',
              message: `One-sided relationship between ${characterId} and ${rel.targetCharacterId}`,
              suggestions: [
                'Add reciprocal relationship definition',
                'Review relationship dynamics',
              ],
            });
          }
        }
      });
    }

    return issues;
  }

  private calculateMetrics(arcs: Map<string, CharacterArc>): AnalysisMetrics {
    const arcArray = Array.from(arcs.values());

    // Calculate average growth
    const averageGrowth =
      arcArray.reduce((sum, arc) => sum + arc.development.growth, 0) / arcArray.length;

    // Calculate relationship density
    const maxPossibleRelationships = arcs.size * (arcs.size - 1);
    const actualRelationships = arcArray.reduce((sum, arc) => sum + arc.relationships.length, 0);
    const relationshipDensity =
      maxPossibleRelationships > 0 ? actualRelationships / maxPossibleRelationships : 0;

    // Calculate arc completion
    const arcCompletion =
      arcArray.reduce(
        (sum, arc) => sum + (arc.points.some(p => p.type === 'resolution') ? 1 : 0),
        0
      ) / arcArray.length;

    // Calculate overall confidence
    const overallConfidence =
      arcArray.reduce(
        (sum, arc) =>
          sum + arc.points.reduce((pSum, p) => pSum + p.confidence, 0) / arc.points.length,
        0
      ) / arcArray.length;

    return {
      averageGrowth,
      relationshipDensity,
      arcCompletion,
      overallConfidence,
    };
  }
}

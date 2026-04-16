import { createLogger } from '@/utils/logger';
import { CharacterArc, CharacterPoint, CharacterRelationship } from './characterAnalysis.js';

const logger = createLogger('ArcMappingService');

export interface ArcMappingConfig {
  minPoints: number;
  requireResolution: boolean;
  minConfidence: number;
}

export class ArcMappingService {
  private config: ArcMappingConfig;

  constructor(config: ArcMappingConfig) {
    this.config = config;
  }

  async mapCharacterPoints(points: CharacterPoint[]): Promise<CharacterPoint[]> {
    try {
      // Sort points by position
      const sortedPoints = [...points].sort((a, b) => a.position - b.position);

      // Calculate growth for each point
      return sortedPoints.map((point, index) => ({
        ...point,
        growth: this.calculatePointGrowth(point, sortedPoints.slice(0, index)),
      }));
    } catch (error) {
      logger.error('Failed to map character points', { error });
      throw error;
    }
  }

  async mapCharacterRelationships(
    relationships: CharacterRelationship[],
    allCharacterIds: string[]
  ): Promise<CharacterRelationship[]> {
    try {
      return relationships.map(rel => ({
        ...rel,
        strength: this.calculateRelationshipStrength(rel, allCharacterIds),
      }));
    } catch (error) {
      logger.error('Failed to map character relationships', { error });
      throw error;
    }
  }

  private calculatePointGrowth(point: CharacterPoint, previousPoints: CharacterPoint[]): number {
    if (previousPoints.length === 0) {
      return 0;
    }

    const baseGrowth = point.position / (previousPoints.length + 1);
    const confidenceAdjustment = (point.confidence - 0.5) * 0.2;
    const elementGrowth = point.dramaticaElements.length * 0.1;

    return Math.min(1, Math.max(0, baseGrowth + confidenceAdjustment + elementGrowth));
  }

  private calculateRelationshipStrength(
    relationship: CharacterRelationship,
    allCharacterIds: string[]
  ): number {
    // Base strength from relationship type
    const typeStrength = {
      ally: 0.7,
      opponent: 0.8,
      mentor: 0.9,
      student: 0.6,
    }[relationship.type];

    // Adjust based on development
    const developmentFactor = relationship.development / 100;

    // Network centrality factor
    const centralityFactor = allCharacterIds.length > 0 ? 1 / Math.sqrt(allCharacterIds.length) : 0;

    return Math.min(1, (typeStrength + developmentFactor + centralityFactor) / 3);
  }

  validateArcMapping(arc: CharacterArc): string[] {
    const issues: string[] = [];

    // Check point count
    if (arc.points.length < this.config.minPoints) {
      issues.push(`Arc requires at least ${this.config.minPoints} points`);
    }

    // Check resolution
    if (this.config.requireResolution && !arc.points.some(p => p.type === 'resolution')) {
      issues.push('Arc requires a resolution point');
    }

    // Check confidence levels
    const lowConfidencePoints = arc.points.filter(p => p.confidence < this.config.minConfidence);
    if (lowConfidencePoints.length > 0) {
      issues.push(`${lowConfidencePoints.length} points have low confidence`);
    }

    // Check growth progression
    const growthValues = arc.points.map(p => p.growth);
    const isProgressiveGrowth = growthValues.every(
      (val, i) => i === 0 || val >= growthValues[i - 1]
    );
    if (!isProgressiveGrowth) {
      issues.push('Growth should generally increase through the arc');
    }

    return issues;
  }
}

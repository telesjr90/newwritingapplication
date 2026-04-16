import { BeliefNode, BeliefRelation } from '@/utils/analysis/types/belief';

interface DissonanceResult {
  severity: number;
  beliefs: string[];
  type: DissonanceType;
  explanation: string;
  recommendations: string[];
}

type DissonanceType = 
  | 'direct_contradiction'
  | 'indirect_contradiction'
  | 'value_conflict'
  | 'behavioral_inconsistency';

export class CognitiveDissonanceDetector {
  private readonly severityThreshold: number;
  private readonly maxChainLength: number;

  constructor(
    config: {
      severityThreshold?: number;
      maxChainLength?: number;
    } = {}
  ) {
    this.severityThreshold = config.severityThreshold || 0.5;
    this.maxChainLength = config.maxChainLength || 5;
  }

  async detectDissonance(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): Promise<DissonanceResult[]> {
    const dissonances: DissonanceResult[] = [];

    // Direct contradictions
    const directContradictions = this.findDirectContradictions(beliefs, relations);
    dissonances.push(...directContradictions);

    // Indirect contradictions
    const indirectContradictions = this.findIndirectContradictions(beliefs, relations);
    dissonances.push(...indirectContradictions);

    // Value conflicts
    const valueConflicts = this.findValueConflicts(beliefs, relations);
    dissonances.push(...valueConflicts);

    // Behavioral inconsistencies
    const behavioralInconsistencies = this.findBehavioralInconsistencies(beliefs, relations);
    dissonances.push(...behavioralInconsistencies);

    return dissonances
      .filter(d => d.severity >= this.severityThreshold)
      .sort((a, b) => b.severity - a.severity);
  }

  private findDirectContradictions(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): DissonanceResult[] {
    return relations
      .filter(r => r.type === 'contradicts')
      .map(r => {
        const sourceNode = beliefs.find(b => b.id === r.sourceId);
        const targetNode = beliefs.find(b => b.id === r.targetId);
        
        if (!sourceNode || !targetNode) {return null;}

        const severity = r.strength * Math.min(
          sourceNode.strength,
          targetNode.strength
        );

        return {
          severity,
          beliefs: [r.sourceId, r.targetId],
          type: 'direct_contradiction' as DissonanceType,
          explanation: `Direct contradiction between beliefs in ${sourceNode.context.domain}`,
          recommendations: [
            'Review evidence supporting each belief',
            'Consider if both beliefs can be partially true',
            'Evaluate the context in which each belief holds'
          ]
        };
      })
      .filter((result): result is DissonanceResult => result !== null);
  }

  private findIndirectContradictions(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): DissonanceResult[] {
    // Implementation similar to BeliefAnalysisSystem's indirect contradiction detection
    // but with added explanation and recommendations
    return [];
  }

  private findValueConflicts(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): DissonanceResult[] {
    // Detect conflicts between core values/beliefs
    const coreBeliefs = beliefs.filter(b => b.type === 'core');
    const conflicts: DissonanceResult[] = [];

    for (let i = 0; i < coreBeliefs.length; i++) {
      for (let j = i + 1; j < coreBeliefs.length; j++) {
        const belief1 = coreBeliefs[i];
        const belief2 = coreBeliefs[j];

        if (belief1.context.domain !== belief2.context.domain) {
          const relationStrength = this.findRelationStrength(
            belief1.id,
            belief2.id,
            relations
          );

          if (relationStrength > 0) {
            conflicts.push({
              severity: relationStrength * Math.min(belief1.strength, belief2.strength),
              beliefs: [belief1.id, belief2.id],
              type: 'value_conflict',
              explanation: `Potential conflict between core beliefs in different domains: ${belief1.context.domain} vs ${belief2.context.domain}`,
              recommendations: [
                'Examine the relationship between the domains',
                'Consider if the conflict is necessary or apparent',
                'Look for ways to reconcile the beliefs'
              ]
            });
          }
        }
      }
    }

    return conflicts;
  }

  private findBehavioralInconsistencies(
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): DissonanceResult[] {
    // Detect inconsistencies between beliefs and their practical implications
    return [];
  }

  private findRelationStrength(
    id1: string,
    id2: string,
    relations: BeliefRelation[]
  ): number {
    const directRelation = relations.find(r =>
      (r.sourceId === id1 && r.targetId === id2) ||
      (r.sourceId === id2 && r.targetId === id1)
    );

    return directRelation ? directRelation.strength : 0;
  }
} 

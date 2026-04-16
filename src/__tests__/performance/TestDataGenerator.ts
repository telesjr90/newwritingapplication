import { BeliefNode, BeliefRelation } from '../../types/belief';
import { v4 as uuidv4 } from 'uuid';

export class TestDataGenerator {
  private readonly beliefTypes = ['value', 'belief', 'attitude'];
  private readonly relationTypes = ['supports', 'contradicts', 'influences', 'depends_on'];
  private readonly contexts = ['personal', 'professional', 'social', 'cultural', 'political'];

  generateBeliefs(count: number): BeliefNode[] {
    const beliefs: BeliefNode[] = [];
    
    for (let i = 0; i < count; i++) {
      beliefs.push(this.generateBelief());
    }

    return beliefs;
  }

  generateRelations(beliefs: BeliefNode[], density: number): BeliefRelation[] {
    const relations: BeliefRelation[] = [];
    const maxRelations = Math.floor(beliefs.length * beliefs.length * density);
    
    for (let i = 0; i < maxRelations; i++) {
      const source = beliefs[Math.floor(Math.random() * beliefs.length)];
      const target = beliefs[Math.floor(Math.random() * beliefs.length)];
      
      if (source.id !== target.id) {
        relations.push(this.generateRelation(source.id, target.id));
      }
    }

    return relations;
  }

  generateTimeSeriesData(
    pointCount: number,
    beliefCount: number
  ): Array<{
    timestamp: number;
    beliefs: BeliefNode[];
    relations: BeliefRelation[];
  }> {
    const timePoints = [];
    const baseBeliefs = this.generateBeliefs(beliefCount);
    const baseRelations = this.generateRelations(baseBeliefs, 0.3);
    
    for (let i = 0; i < pointCount; i++) {
      const timestamp = Date.now() - (pointCount - i) * 24 * 60 * 60 * 1000; // Daily intervals
      const evolvedBeliefs = this.evolveBeliefs(baseBeliefs, i / pointCount);
      const evolvedRelations = this.evolveRelations(baseRelations, i / pointCount);
      
      timePoints.push({
        timestamp,
        beliefs: evolvedBeliefs,
        relations: evolvedRelations
      });
    }

    return timePoints;
  }

  generateRealTimeScenario(
    baseBeliefCount: number,
    operationCount: number
  ): {
    beliefs: BeliefNode[];
    relations: BeliefRelation[];
    operations: Array<{
      type: string;
      payload: any;
      expectedLatency: number;
    }>;
  } {
    const beliefs = this.generateBeliefs(baseBeliefCount);
    const relations = this.generateRelations(beliefs, 0.3);
    const operations = this.generateOperations(operationCount, beliefs, relations);

    return {
      beliefs,
      relations,
      operations
    };
  }

  private generateBelief(): BeliefNode {
    return {
      id: uuidv4(),
      content: `Belief statement ${Math.random().toString(36).substring(7)}`,
      type: this.beliefTypes[Math.floor(Math.random() * this.beliefTypes.length)] as 'value' | 'belief' | 'attitude',
      strength: Math.random(),
      evidence: this.generateEvidence(),
      context: this.generateContext(),
      metadata: this.generateMetadata()
    };
  }

  private generateRelation(sourceId: string, targetId: string): BeliefRelation {
    return {
      id: uuidv4(),
      sourceId,
      targetId,
      type: this.relationTypes[Math.floor(Math.random() * this.relationTypes.length)] as 'supports' | 'contradicts' | 'influences' | 'depends_on',
      strength: Math.random(),
      evidence: this.generateEvidence()
    };
  }

  private generateEvidence(): string[] {
    const count = Math.floor(Math.random() * 3) + 1;
    return Array(count).fill(0).map(() => 
      `Evidence ${Math.random().toString(36).substring(7)}`
    );
  }

  private generateContext(): string[] {
    const count = Math.floor(Math.random() * 2) + 1;
    return Array(count).fill(0).map(() =>
      this.contexts[Math.floor(Math.random() * this.contexts.length)]
    );
  }

  private generateMetadata(): Record<string, any> {
    return {
      createdAt: Date.now() - Math.floor(Math.random() * 1000000),
      confidence: Math.random(),
      source: `Source ${Math.random().toString(36).substring(7)}`
    };
  }

  private evolveBeliefs(beliefs: BeliefNode[], evolutionFactor: number): BeliefNode[] {
    return beliefs.map(belief => ({
      ...belief,
      strength: Math.min(1, belief.strength + (Math.random() - 0.5) * evolutionFactor),
      metadata: {
        ...belief.metadata,
        lastUpdated: Date.now()
      }
    }));
  }

  private evolveRelations(relations: BeliefRelation[], evolutionFactor: number): BeliefRelation[] {
    return relations.map(relation => ({
      ...relation,
      strength: Math.min(1, relation.strength + (Math.random() - 0.5) * evolutionFactor)
    }));
  }

  private generateOperations(
    count: number,
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): Array<{
    type: string;
    payload: any;
    expectedLatency: number;
  }> {
    const operations = [];
    const operationTypes = ['BELIEF_ADDED', 'BELIEF_MODIFIED', 'BELIEF_REMOVED', 'RELATION_CHANGED'];
    
    for (let i = 0; i < count; i++) {
      const type = operationTypes[Math.floor(Math.random() * operationTypes.length)];
      operations.push({
        type,
        payload: this.generateOperationPayload(type, beliefs, relations),
        expectedLatency: 50 + Math.random() * 50 // 50-100ms
      });
    }

    return operations;
  }

  private generateOperationPayload(
    type: string,
    beliefs: BeliefNode[],
    relations: BeliefRelation[]
  ): any {
    switch (type) {
      case 'BELIEF_ADDED':
        return {
          beliefId: uuidv4(),
          changes: this.generateBelief()
        };
      case 'BELIEF_MODIFIED':
        return {
          beliefId: beliefs[Math.floor(Math.random() * beliefs.length)].id,
          changes: {
            strength: Math.random(),
            content: `Modified belief ${Math.random().toString(36).substring(7)}`
          }
        };
      case 'BELIEF_REMOVED':
        return {
          beliefId: beliefs[Math.floor(Math.random() * beliefs.length)].id
        };
      case 'RELATION_CHANGED':
        return {
          relationId: relations[Math.floor(Math.random() * relations.length)].id,
          changes: {
            strength: Math.random(),
            type: this.relationTypes[Math.floor(Math.random() * this.relationTypes.length)]
          }
        };
      default:
        return {};
    }
  }
} 
import { EmotionAnalyzer } from '@/utils/emotionAnalyzer';
import { NLPProcessor } from '@/utils/nlp/processor';

interface Conflict {
  type: 'character' | 'internal';
  entities?: Entity[];
  intensity: number;
}

interface Entity {
  name: string;
  type: string;
  mentions: Array<{
    text: { content: string; beginOffset: number };
    type: string;
    sentiment: { magnitude: number; score: number };
  }>;
  sentiment?: {
    score: number;
    magnitude: number;
  };
}

interface EntitySentiment {
  name: string;
  sentiment?: {
    score: number;
    magnitude: number;
  };
}

interface EmotionalState {
  detectedEmotions: Array<{
    emotion: string;
    matches: string[];
  }>;
  emotionalProfile: {
    complexity: number;
    intensity: number;
  };
}

interface ConflictAnalysis {
  primaryConflictType: string;
  overallIntensity: number;
  emotionalImpact: any;
  progression: string;
}

export class ConflictDetector {
  private nlp: NLPProcessor;
  private emotionAnalyzer: EmotionAnalyzer;

  constructor() {
    this.nlp = new NLPProcessor();
    this.emotionAnalyzer = new EmotionAnalyzer();
  }

  async detectConflicts(text: string) {
    const entities = await this.nlp.analyzeEntities(text);
    const entitySentiments = await this.nlp.analyzeEntitySentiment(text);
    const emotionalState =
      await this.emotionAnalyzer.analyzeEmotionalState(text);

    const conflicts = this.identifyConflicts(
      entities,
      entitySentiments,
      emotionalState
    );
    const analysis = this.analyzeConflictDynamics(conflicts, emotionalState);

    return {
      conflicts,
      analysis,
      recommendations: this.generateRecommendations(conflicts, analysis),
    };
  }

  private identifyConflicts(
    entities: Entity[],
    entitySentiments: EntitySentiment[],
    emotionalState: EmotionalState
  ): Conflict[] {
    const conflicts: Conflict[] = [];

    // Identify character conflicts
    for (let i = 0; i < entities.length; i++) {
      for (let j = i + 1; j < entities.length; j++) {
        if (
          this.hasConflictingRelationship(
            entities[i],
            entities[j],
            entitySentiments
          )
        ) {
          conflicts.push({
            type: 'character',
            entities: [entities[i], entities[j]],
            intensity: this.calculateConflictIntensity(
              entities[i],
              entities[j],
              entitySentiments
            ),
          });
        }
      }
    }

    // Identify internal conflicts
    if (this.hasInternalConflict(emotionalState)) {
      conflicts.push({
        type: 'internal',
        intensity: this.calculateInternalConflictIntensity(emotionalState),
      });
    }

    return conflicts;
  }

  private hasConflictingRelationship(
    entity1: Entity,
    entity2: Entity,
    entitySentiments: EntitySentiment[]
  ): boolean {
    const sentiment1 =
      entitySentiments.find(s => s.name === entity1.name)?.sentiment?.score ||
      0;
    const sentiment2 =
      entitySentiments.find(s => s.name === entity2.name)?.sentiment?.score ||
      0;
    return (
      Math.sign(sentiment1) !== Math.sign(sentiment2) &&
      Math.abs(sentiment1 - sentiment2) > 0.5
    );
  }

  private calculateConflictIntensity(
    entity1: Entity,
    entity2: Entity,
    entitySentiments: EntitySentiment[]
  ): number {
    const sentiment1 =
      entitySentiments.find(s => s.name === entity1.name)?.sentiment?.score ||
      0;
    const sentiment2 =
      entitySentiments.find(s => s.name === entity2.name)?.sentiment?.score ||
      0;
    return Math.abs(sentiment1 - sentiment2);
  }

  private hasInternalConflict(emotionalState: EmotionalState): boolean {
    const { detectedEmotions } = emotionalState;
    return (
      detectedEmotions.length >= 2 &&
      detectedEmotions.some(
        emotion => emotion.emotion === 'fear' || emotion.emotion === 'anger'
      )
    );
  }

  private calculateInternalConflictIntensity(
    emotionalState: EmotionalState
  ): number {
    return (
      emotionalState.emotionalProfile.complexity *
      emotionalState.emotionalProfile.intensity
    );
  }

  private analyzeConflictDynamics(
    conflicts: Conflict[],
    emotionalState: EmotionalState
  ): ConflictAnalysis {
    return {
      primaryConflictType: conflicts[0]?.type || 'none',
      overallIntensity: this.calculateOverallIntensity(conflicts),
      emotionalImpact: emotionalState.emotionalProfile,
      progression: this.assessConflictProgression(conflicts),
    };
  }

  private calculateOverallIntensity(conflicts: Conflict[]): number {
    if (conflicts.length === 0) {return 0;}
    return (
      conflicts.reduce((sum, conflict) => sum + conflict.intensity, 0) /
      conflicts.length
    );
  }

  private assessConflictProgression(conflicts: Conflict[]): string {
    const intensity = this.calculateOverallIntensity(conflicts);
    if (intensity < 0.3) {return 'building';}
    if (intensity < 0.7) {return 'escalating';}
    return 'climactic';
  }

  private generateRecommendations(
    conflicts: Conflict[],
    analysis: ConflictAnalysis
  ): string[] {
    const recommendations: string[] = [];

    if (conflicts.length === 0) {
      recommendations.push(
        'Consider introducing conflict to drive the narrative'
      );
    } else {
      if (analysis.overallIntensity < 0.5) {
        recommendations.push('Consider intensifying existing conflicts');
      }
      if (conflicts.every(c => c.type === 'character')) {
        recommendations.push('Consider adding internal conflicts');
      }
    }

    return recommendations;
  }
}

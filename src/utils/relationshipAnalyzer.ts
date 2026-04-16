import { EmotionAnalyzer } from '@/utils/emotionAnalyzer';
import { NLPProcessor } from '@/utils/nlp/processor';

export class RelationshipAnalyzer {
  private nlp: NLPProcessor;
  private emotionAnalyzer: EmotionAnalyzer;

  constructor() {
    this.nlp = new NLPProcessor();
    this.emotionAnalyzer = new EmotionAnalyzer();
  }

  async analyzeRelationships(text: string) {
    const entities = await this.nlp.analyzeEntities(text);
    const entitySentiments = await this.nlp.analyzeEntitySentiment(text);
    const emotionalState =
      await this.emotionAnalyzer.analyzeEmotionalState(text);

    const characters = this.identifyCharacters(entities, entitySentiments);
    const relationships = this.mapRelationships(characters, entitySentiments);
    const dynamics = this.analyzeDynamics(relationships, emotionalState);

    return {
      characters,
      relationships,
      dynamics,
      analysis: this.generateRelationshipAnalysis(relationships, dynamics),
    };
  }

  private identifyCharacters(entities: any[], entitySentiments: any[]) {
    return entities
      .filter(entity => entity.type === 'PERSON')
      .map(entity => ({
        id: Math.random().toString(36).substr(2, 9),
        name: entity.name,
        sentiment: entitySentiments.find(s => s.name === entity.name)
          ?.sentiment || { score: 0, magnitude: 0 },
        prominence: entity.salience,
      }));
  }

  private mapRelationships(characters: any[], entitySentiments: any[]) {
    const relationships = [];

    for (let i = 0; i < characters.length; i++) {
      for (let j = i + 1; j < characters.length; j++) {
        relationships.push({
          id: Math.random().toString(36).substr(2, 9),
          character1Id: characters[i].id,
          character2Id: characters[j].id,
          type: this.determineRelationshipType(
            characters[i],
            characters[j],
            entitySentiments
          ),
          strength: this.calculateRelationshipStrength(
            characters[i],
            characters[j],
            entitySentiments
          ),
          dynamics: this.assessRelationshipDynamics(
            characters[i],
            characters[j],
            entitySentiments
          ),
        });
      }
    }

    return relationships;
  }

  private determineRelationshipType(
    char1: any,
    char2: any,
    entitySentiments: any[]
  ): string {
    const sentiment1 =
      entitySentiments.find(s => s.name === char1.name)?.sentiment?.score || 0;
    const sentiment2 =
      entitySentiments.find(s => s.name === char2.name)?.sentiment?.score || 0;

    if (sentiment1 * sentiment2 > 0.3) {return 'allied';}
    if (sentiment1 * sentiment2 < -0.3) {return 'antagonistic';}
    if (Math.abs(sentiment1 - sentiment2) > 0.5) {return 'complex';}
    return 'neutral';
  }

  private calculateRelationshipStrength(
    char1: any,
    char2: any,
    entitySentiments: any[]
  ): number {
    const sentiment1 =
      entitySentiments.find(s => s.name === char1.name)?.sentiment?.magnitude ||
      0;
    const sentiment2 =
      entitySentiments.find(s => s.name === char2.name)?.sentiment?.magnitude ||
      0;
    return (sentiment1 + sentiment2) / 2;
  }

  private assessRelationshipDynamics(
    char1: any,
    char2: any,
    entitySentiments: any[]
  ) {
    const sentiment1 = entitySentiments.find(s => s.name === char1.name)
      ?.sentiment || { score: 0, magnitude: 0 };
    const sentiment2 = entitySentiments.find(s => s.name === char2.name)
      ?.sentiment || { score: 0, magnitude: 0 };

    return {
      balance: this.calculatePowerBalance(sentiment1, sentiment2),
      tension: this.calculateTensionLevel(sentiment1, sentiment2),
      stability: this.assessStability(sentiment1, sentiment2),
    };
  }

  private calculatePowerBalance(sentiment1: any, sentiment2: any): number {
    return (
      1 -
      Math.abs(sentiment1.magnitude - sentiment2.magnitude) /
        Math.max(sentiment1.magnitude, sentiment2.magnitude)
    );
  }

  private calculateTensionLevel(sentiment1: any, sentiment2: any): number {
    return Math.abs(sentiment1.score - sentiment2.score);
  }

  private assessStability(sentiment1: any, sentiment2: any): number {
    const scoreDiff = Math.abs(sentiment1.score - sentiment2.score);
    const magnitudeDiff = Math.abs(sentiment1.magnitude - sentiment2.magnitude);
    return 1 - (scoreDiff + magnitudeDiff) / 4;
  }

  private analyzeDynamics(relationships: any[], emotionalState: any) {
    return {
      networkDensity: this.calculateNetworkDensity(relationships),
      powerDistribution: this.analyzePowerDistribution(relationships),
      emotionalClimate: this.assessEmotionalClimate(
        relationships,
        emotionalState
      ),
    };
  }

  private calculateNetworkDensity(relationships: any[]): number {
    const uniqueCharacters = new Set();
    relationships.forEach(rel => {
      uniqueCharacters.add(rel.character1Id);
      uniqueCharacters.add(rel.character2Id);
    });

    const maxPossibleRelationships =
      (uniqueCharacters.size * (uniqueCharacters.size - 1)) / 2;
    return relationships.length / maxPossibleRelationships;
  }

  private analyzePowerDistribution(relationships: any[]) {
    const characterPower = new Map();

    relationships.forEach(rel => {
      const power1 = characterPower.get(rel.character1Id) || 0;
      const power2 = characterPower.get(rel.character2Id) || 0;
      characterPower.set(rel.character1Id, power1 + rel.strength);
      characterPower.set(rel.character2Id, power2 + rel.strength);
    });

    const powers = Array.from(characterPower.values());
    const variance = this.calculateVariance(powers);

    return {
      centralization: variance / Math.max(...powers),
      distribution: this.categorizeDistribution(variance),
    };
  }

  private calculateVariance(numbers: number[]): number {
    const mean = numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
    const squareDiffs = numbers.map(num => Math.pow(num - mean, 2));
    return squareDiffs.reduce((sum, diff) => sum + diff, 0) / numbers.length;
  }

  private categorizeDistribution(variance: number): string {
    if (variance < 0.1) {return 'balanced';}
    if (variance < 0.3) {return 'moderately centralized';}
    return 'highly centralized';
  }

  private assessEmotionalClimate(relationships: any[], emotionalState: any) {
    return {
      overallTone: emotionalState.emotionalProfile.dominantEmotion,
      intensity: emotionalState.emotionalProfile.intensity,
      volatility: 1 - emotionalState.emotionalProfile.stability,
    };
  }

  private generateRelationshipAnalysis(relationships: any[], dynamics: any) {
    return {
      summary: this.generateAnalysisSummary(relationships, dynamics),
      patterns: this.identifySignificantPatterns(relationships),
      recommendations: this.generateRecommendations(relationships, dynamics),
    };
  }

  private generateAnalysisSummary(relationships: any[], dynamics: any) {
    return {
      dominantDynamic: this.identifyDominantDynamic(relationships),
      networkCharacteristics: {
        density: dynamics.networkDensity,
        powerStructure: dynamics.powerDistribution.distribution,
        emotionalTone: dynamics.emotionalClimate.overallTone,
      },
    };
  }

  private identifyDominantDynamic(relationships: any[]): string {
    const typeCounts = relationships.reduce((counts: any, rel: any) => {
      counts[rel.type] = (counts[rel.type] || 0) + 1;
      return counts;
    }, {});

    return Object.entries(typeCounts).sort(
      ([, a]: any, [, b]: any) => b - a
    )[0][0];
  }

  private identifySignificantPatterns(relationships: any[]) {
    return {
      strongRelationships: relationships.filter(r => r.strength > 0.7).length,
      conflictedRelationships: relationships.filter(
        r => r.type === 'antagonistic'
      ).length,
      balancedRelationships: relationships.filter(r => r.dynamics.balance > 0.7)
        .length,
    };
  }

  private generateRecommendations(
    relationships: any[],
    dynamics: any
  ): string[] {
    const recommendations = [];

    if (dynamics.networkDensity < 0.3) {
      recommendations.push('Consider developing more character interactions');
    }

    if (relationships.every(r => r.type === 'neutral')) {
      recommendations.push('Consider adding more varied relationship dynamics');
    }

    if (dynamics.powerDistribution.centralization > 0.7) {
      recommendations.push(
        'Consider balancing power dynamics among characters'
      );
    }

    return recommendations;
  }
}

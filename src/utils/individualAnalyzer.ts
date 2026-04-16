import { EmotionAnalyzer } from '@/utils/emotionAnalyzer';
import { NLPProcessor } from '@/utils/nlp/processor';

export class IndividualAnalyzer {
  private nlp: NLPProcessor;
  private emotionAnalyzer: EmotionAnalyzer;

  constructor() {
    this.nlp = new NLPProcessor();
    this.emotionAnalyzer = new EmotionAnalyzer();
  }

  async analyzeIndividual(text: string) {
    const entities = await this.nlp.analyzeEntities(text);
    const entitySentiments = await this.nlp.analyzeEntitySentiment(text);
    const emotionalState =
      await this.emotionAnalyzer.analyzeEmotionalState(text);

    const traits = this.identifyTraits(entities, entitySentiments);
    const motivations = this.analyzeMotivations(entities, emotionalState);
    const behaviors = this.analyzeBehaviors(
      entities,
      entitySentiments,
      emotionalState
    );

    return {
      traits,
      motivations,
      behaviors,
      analysis: this.generateIndividualAnalysis(traits, motivations, behaviors),
    };
  }

  private identifyTraits(entities: any[], entitySentiments: any[]) {
    return entities
      .filter(entity => entity.type === 'PERSON')
      .map(entity => ({
        id: Math.random().toString(36).substr(2, 9),
        name: entity.name,
        traits: this.extractTraits(entity, entitySentiments),
        prominence: entity.salience,
      }));
  }

  private extractTraits(entity: any, entitySentiments: any[]) {
    const sentiment = entitySentiments.find(s => s.name === entity.name)
      ?.sentiment || { score: 0, magnitude: 0 };
    return {
      disposition: this.determineDisposition(sentiment.score),
      intensity: sentiment.magnitude,
      consistency: this.calculateTraitConsistency(entity.mentions),
    };
  }

  private determineDisposition(sentimentScore: number): string {
    if (sentimentScore > 0.3) {return 'positive';}
    if (sentimentScore < -0.3) {return 'negative';}
    return 'neutral';
  }

  private calculateTraitConsistency(mentions: any[]): number {
    if (!mentions || mentions.length === 0) {return 0;}
    const sentiments = mentions.map(m => m.sentiment?.score || 0);
    const variance = this.calculateVariance(sentiments);
    return 1 - Math.min(variance, 1);
  }

  private calculateVariance(numbers: number[]): number {
    const mean = numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
    const squareDiffs = numbers.map(num => Math.pow(num - mean, 2));
    return squareDiffs.reduce((sum, diff) => sum + diff, 0) / numbers.length;
  }

  private analyzeMotivations(entities: any[], emotionalState: any) {
    return entities
      .filter(entity => entity.type === 'PERSON')
      .map(entity => ({
        characterId: entity.name,
        primaryMotivation: this.determinePrimaryMotivation(
          entity,
          emotionalState
        ),
        intensity: this.calculateMotivationIntensity(entity, emotionalState),
        clarity: this.assessMotivationClarity(entity, emotionalState),
      }));
  }

  private determinePrimaryMotivation(entity: any, emotionalState: any): string {
    const dominantEmotion = emotionalState.emotionalProfile.dominantEmotion;

    const motivationMap: { [key: string]: string } = {
      joy: 'achievement',
      sadness: 'restoration',
      anger: 'justice',
      fear: 'security',
      surprise: 'discovery',
      disgust: 'preservation',
    };

    return motivationMap[dominantEmotion] || 'undefined';
  }

  private calculateMotivationIntensity(
    entity: any,
    emotionalState: any
  ): number {
    return emotionalState.emotionalProfile.intensity * entity.salience;
  }

  private assessMotivationClarity(entity: any, emotionalState: any): number {
    return (
      emotionalState.emotionalProfile.stability *
      (1 - emotionalState.emotionalProfile.complexity / 10)
    );
  }

  private analyzeBehaviors(
    entities: any[],
    entitySentiments: any[],
    emotionalState: any
  ) {
    return entities
      .filter(entity => entity.type === 'PERSON')
      .map(entity => ({
        characterId: entity.name,
        patterns: this.identifyBehaviorPatterns(entity, entitySentiments),
        consistency: this.evaluateBehaviorConsistency(entity, emotionalState),
        adaptability: this.assessBehaviorAdaptability(entity, emotionalState),
      }));
  }

  private identifyBehaviorPatterns(entity: any, entitySentiments: any[]) {
    const sentiment = entitySentiments.find(s => s.name === entity.name)
      ?.sentiment || { score: 0, magnitude: 0 };
    return {
      dominantPattern: this.determineDominantPattern(sentiment),
      intensity: sentiment.magnitude,
      frequency: entity.mentions.length,
    };
  }

  private determineDominantPattern(sentiment: any): string {
    const score = sentiment.score;
    const magnitude = sentiment.magnitude;

    if (magnitude < 0.3) {return 'passive';}
    if (score > 0.3) {return 'proactive';}
    if (score < -0.3) {return 'reactive';}
    return 'balanced';
  }

  private evaluateBehaviorConsistency(
    entity: any,
    emotionalState: any
  ): number {
    return emotionalState.emotionalProfile.stability;
  }

  private assessBehaviorAdaptability(entity: any, emotionalState: any): number {
    return 1 - emotionalState.emotionalProfile.stability;
  }

  private generateIndividualAnalysis(
    traits: any[],
    motivations: any[],
    behaviors: any[]
  ) {
    return {
      summary: this.generateAnalysisSummary(traits, motivations, behaviors),
      patterns: this.identifySignificantPatterns(traits, behaviors),
      recommendations: this.generateRecommendations(
        traits,
        motivations,
        behaviors
      ),
    };
  }

  private generateAnalysisSummary(
    traits: any[],
    motivations: any[],
    behaviors: any[]
  ) {
    const dominantTraits = traits
      .sort((a, b) => b.prominence - a.prominence)
      .slice(0, 3)
      .map(t => t.name);

    const primaryMotivations = motivations
      .filter(m => m.intensity > 0.5)
      .map(m => m.primaryMotivation);

    const significantBehaviors = behaviors
      .filter(b => b.patterns.intensity > 0.5)
      .map(b => b.patterns.dominantPattern);

    return {
      dominantTraits,
      primaryMotivations,
      significantBehaviors,
    };
  }

  private identifySignificantPatterns(traits: any[], behaviors: any[]) {
    return {
      consistentTraits: traits.filter(t => t.traits.consistency > 0.7).length,
      adaptiveBehaviors: behaviors.filter(b => b.adaptability > 0.5).length,
      stablePatterns: behaviors.filter(b => b.consistency > 0.7).length,
    };
  }

  private generateRecommendations(
    traits: any[],
    motivations: any[],
    behaviors: any[]
  ): string[] {
    const recommendations = [];

    if (traits.every(t => t.traits.consistency > 0.8)) {
      recommendations.push(
        'Consider adding more character complexity through trait variations'
      );
    }

    if (motivations.every(m => m.clarity < 0.5)) {
      recommendations.push('Consider clarifying character motivations');
    }

    if (behaviors.every(b => b.patterns.dominantPattern === 'passive')) {
      recommendations.push(
        'Consider adding more proactive character behaviors'
      );
    }

    return recommendations;
  }
}

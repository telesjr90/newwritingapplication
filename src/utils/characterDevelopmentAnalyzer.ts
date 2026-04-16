import { ConflictDetector } from '@/utils/conflictDetector';
import { EmotionAnalyzer } from '@/utils/emotionAnalyzer';
import { NLPProcessor } from '@/utils/nlp/processor';

interface Character {
  id: string;
  name: string;
  mentions: Array<{
    text: { content: string; beginOffset: number };
    type: string;
    sentiment: { magnitude: number; score: number };
  }>;
  sentiment: {
    score: number;
    magnitude: number;
  };
  salience: number;
}

interface CharacterArc {
  characterId: string;
  arc: string;
  development: {
    complexity: number;
    consistency: number;
    impact: number;
  };
  emotionalJourney: {
    dominantEmotion: string;
    emotionalRange: number;
    intensity: number;
  };
}

interface Relationship {
  character1Id: string;
  character2Id: string;
  type: string;
  strength: number;
}

interface ConflictData {
  conflicts: Array<{
    type: 'character' | 'internal';
    entities?: Array<{
      name: string;
      type: string;
      mentions: Array<{
        text: { content: string; beginOffset: number };
        type: string;
        sentiment: { magnitude: number; score: number };
      }>;
      salience: number;
    }>;
    intensity: number;
  }>;
  analysis: {
    primaryConflictType: string;
    overallIntensity: number;
    emotionalImpact: any;
    progression: string;
  };
  recommendations: string[];
}

interface EmotionalState {
  emotionalProfile: {
    complexity: number;
    stability: number;
    dominantEmotion: string;
  };
}

interface EntitySentiment {
  name: string;
  sentiment?: {
    score: number;
    magnitude: number;
  };
}

interface Entity {
  name: string;
  type: string;
  mentions: Array<{
    text: { content: string; beginOffset: number };
    type: string;
    sentiment: { magnitude: number; score: number };
  }>;
  salience: number;
}

interface DevelopmentAnalysis {
  mainCharacters: string[];
  arcTypes: {
    transformation: number;
    growth: number;
    challenge: number;
    flat: number;
  };
  relationshipDynamics: {
    allied: number;
    conflicted: number;
    neutral: number;
    averageStrength: number;
  };
  recommendations: string[];
}

export class CharacterDevelopmentAnalyzer {
  private nlp: NLPProcessor;
  private emotionAnalyzer: EmotionAnalyzer;
  private conflictDetector: ConflictDetector;

  constructor() {
    this.nlp = new NLPProcessor();
    this.emotionAnalyzer = new EmotionAnalyzer();
    this.conflictDetector = new ConflictDetector();
  }

  async analyzeCharacterDevelopment(text: string) {
    const entities = await this.nlp.analyzeEntities(text);
    const entitySentiments = await this.nlp.analyzeEntitySentiment(text);
    const emotionalState =
      await this.emotionAnalyzer.analyzeEmotionalState(text);
    const conflicts = await this.conflictDetector.detectConflicts(text);

    const characters = this.identifyCharacters(entities, entitySentiments);
    const arcs = this.analyzeCharacterArcs(
      characters,
      emotionalState,
      conflicts
    );
    const relationships = this.analyzeRelationships(
      characters,
      entitySentiments
    );

    return {
      characters,
      arcs,
      relationships,
      analysis: this.generateDevelopmentAnalysis(
        characters,
        arcs,
        relationships
      ),
    };
  }

  private identifyCharacters(
    entities: Entity[],
    entitySentiments: EntitySentiment[]
  ): Character[] {
    return entities
      .filter(entity => entity.type === 'PERSON')
      .map(entity => ({
        id: Math.random().toString(36).substr(2, 9),
        name: entity.name,
        mentions: entity.mentions,
        sentiment: entitySentiments.find(s => s.name === entity.name)
          ?.sentiment || { score: 0, magnitude: 0 },
        salience: entity.salience,
      }));
  }

  private analyzeCharacterArcs(
    characters: Character[],
    emotionalState: EmotionalState,
    conflicts: ConflictData
  ): CharacterArc[] {
    return characters.map(character => ({
      characterId: character.id,
      arc: this.determineArcType(character, emotionalState, conflicts),
      development: this.assessCharacterDevelopment(
        character,
        emotionalState,
        conflicts
      ),
      emotionalJourney: this.mapEmotionalJourney(character, emotionalState),
    }));
  }

  private determineArcType(
    character: Character,
    emotionalState: EmotionalState,
    conflicts: ConflictData
  ): string {
    const hasInternalConflict = conflicts.conflicts.some(
      conflict => conflict.type === 'internal'
    );
    const emotionalChange = Math.abs(character.sentiment.score);

    if (hasInternalConflict && emotionalChange > 0.5) {return 'transformation';}
    if (emotionalChange > 0.3) {return 'growth';}
    if (conflicts.conflicts.length > 0) {return 'challenge';}
    return 'flat';
  }

  private assessCharacterDevelopment(
    character: Character,
    emotionalState: EmotionalState,
    conflicts: ConflictData
  ) {
    return {
      complexity: this.calculateComplexity(character, emotionalState),
      consistency: this.evaluateConsistency(character, emotionalState),
      impact: this.measureConflictImpact(character, conflicts),
    };
  }

  private calculateComplexity(
    character: Character,
    emotionalState: EmotionalState
  ): number {
    return (
      (character.mentions.length * emotionalState.emotionalProfile.complexity) /
      100
    );
  }

  private evaluateConsistency(
    character: Character,
    emotionalState: EmotionalState
  ): number {
    return emotionalState.emotionalProfile.stability;
  }

  private measureConflictImpact(
    character: Character,
    conflicts: ConflictData
  ): number {
    const characterConflicts = conflicts.conflicts.filter(
      conflict =>
        conflict.type === 'character' &&
        conflict.entities?.some(entity => entity.name === character.name)
    );
    return characterConflicts.length > 0
      ? characterConflicts.reduce(
          (sum, conflict) => sum + conflict.intensity,
          0
        ) / characterConflicts.length
      : 0;
  }

  private mapEmotionalJourney(
    character: Character,
    emotionalState: EmotionalState
  ) {
    return {
      dominantEmotion: emotionalState.emotionalProfile.dominantEmotion,
      emotionalRange: emotionalState.emotionalProfile.complexity,
      intensity: character.sentiment.magnitude,
    };
  }

  private analyzeRelationships(
    characters: Character[],
    entitySentiments: EntitySentiment[]
  ): Relationship[] {
    const relationships: Relationship[] = [];

    for (let i = 0; i < characters.length; i++) {
      for (let j = i + 1; j < characters.length; j++) {
        relationships.push({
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
        });
      }
    }

    return relationships;
  }

  private determineRelationshipType(
    char1: Character,
    char2: Character,
    entitySentiments: EntitySentiment[]
  ): string {
    const sentiment1 =
      entitySentiments.find(s => s.name === char1.name)?.sentiment?.score || 0;
    const sentiment2 =
      entitySentiments.find(s => s.name === char2.name)?.sentiment?.score || 0;

    if (sentiment1 * sentiment2 > 0) {return 'allied';}
    if (sentiment1 * sentiment2 < 0) {return 'conflicted';}
    return 'neutral';
  }

  private calculateRelationshipStrength(
    char1: Character,
    char2: Character,
    entitySentiments: EntitySentiment[]
  ): number {
    const sentiment1 =
      entitySentiments.find(s => s.name === char1.name)?.sentiment?.magnitude ||
      0;
    const sentiment2 =
      entitySentiments.find(s => s.name === char2.name)?.sentiment?.magnitude ||
      0;
    return (sentiment1 + sentiment2) / 2;
  }

  private generateDevelopmentAnalysis(
    characters: Character[],
    arcs: CharacterArc[],
    relationships: Relationship[]
  ): DevelopmentAnalysis {
    return {
      mainCharacters: this.identifyMainCharacters(characters),
      arcTypes: this.summarizeArcTypes(arcs),
      relationshipDynamics: this.analyzeRelationshipDynamics(relationships),
      recommendations: this.generateRecommendations(
        characters,
        arcs,
        relationships
      ),
    };
  }

  private identifyMainCharacters(characters: Character[]): string[] {
    return characters
      .sort((a, b) => b.salience - a.salience)
      .slice(0, 3)
      .map(c => c.name);
  }

  private summarizeArcTypes(arcs: CharacterArc[]) {
    return {
      transformation: arcs.filter(a => a.arc === 'transformation').length,
      growth: arcs.filter(a => a.arc === 'growth').length,
      challenge: arcs.filter(a => a.arc === 'challenge').length,
      flat: arcs.filter(a => a.arc === 'flat').length,
    };
  }

  private analyzeRelationshipDynamics(relationships: Relationship[]) {
    return {
      allied: relationships.filter(r => r.type === 'allied').length,
      conflicted: relationships.filter(r => r.type === 'conflicted').length,
      neutral: relationships.filter(r => r.type === 'neutral').length,
      averageStrength:
        relationships.reduce((sum, r) => sum + r.strength, 0) /
        relationships.length,
    };
  }

  private generateRecommendations(
    characters: Character[],
    arcs: CharacterArc[],
    relationships: Relationship[]
  ): string[] {
    const recommendations: string[] = [];

    if (arcs.filter(a => a.arc === 'flat').length > characters.length / 2) {
      recommendations.push('Consider adding more character development arcs');
    }

    if (
      relationships.filter(r => r.type === 'neutral').length >
      relationships.length / 2
    ) {
      recommendations.push(
        'Consider developing stronger character relationships'
      );
    }

    if (arcs.filter(a => a.arc === 'transformation').length === 0) {
      recommendations.push(
        'Consider adding a transformational arc for at least one character'
      );
    }

    return recommendations;
  }
}

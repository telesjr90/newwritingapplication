import { v4 as uuidv4 } from 'uuid';
import { createLogger } from '@/features/analysis/utils/logger';
import {
  findNamedEntities,
  calculateSentenceSimilarity,
  findKeyPhrases,
  analyzeSentiment,
  extractSentences,
} from '@/features/analysis/utils/nlpUtils';
import { DramaticaCharacter, AnalyzedRelationship } from '@/features/analysis/types/dramatica';

const logger = createLogger('CharacterDetector');

interface CharacterMention {
  name: string;
  sentence: string;
  index: number;
  sentiment: number;
}

interface CharacterContext {
  name: string;
  mentions: CharacterMention[];
  cooccurrences: Map<string, number>;
  traits: Set<string>;
  actions: Set<string>;
  sentiment: number;
}

export class CharacterDetector {
  private minMentions: number;
  private minConfidence: number;
  private contextWindow: number;

  constructor(options: {
    minMentions?: number;
    minConfidence?: number;
    contextWindow?: number;
  } = {}) {
    this.minMentions = options.minMentions || 3;
    this.minConfidence = options.minConfidence || 0.7;
    this.contextWindow = options.contextWindow || 3;
  }

  async detectCharacters(text: string): Promise<DramaticaCharacter[]> {
    try {
      logger.info('Starting character detection');
      const sentences = await extractSentences(text);
      const characterContexts = await this.buildCharacterContexts(sentences);
      const characters = await this.analyzeCharacters(characterContexts);
      const relationships = await this.analyzeRelationships(characterContexts);

      // Merge relationship information into characters
      characters.forEach(character => {
        character.relationships = relationships
          .filter(r => r.sourceId === character.id)
          .map(r => ({
            characterId: r.targetId,
            type: r.type,
            strength: r.strength,
          }));
      });

      logger.info(`Detected ${characters.length} characters`);
      return characters;
    } catch (error) {
      logger.error('Error detecting characters:', error);
      throw error;
    }
  }

  private async buildCharacterContexts(sentences: string[]): Promise<Map<string, CharacterContext>> {
    const contexts = new Map<string, CharacterContext>();

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i];
      const entities = await findNamedEntities(sentence);
      const sentiment = await analyzeSentiment(sentence);

      for (const entity of entities) {
        if (entity.type === 'PERSON') {
          const name = entity.entity;
          if (!contexts.has(name)) {
            contexts.set(name, {
              name,
              mentions: [],
              cooccurrences: new Map(),
              traits: new Set(),
              actions: new Set(),
              sentiment: 0,
            });
          }

          const context = contexts.get(name)!;
          context.mentions.push({
            name,
            sentence,
            index: i,
            sentiment: sentiment.score,
          });
          context.sentiment += sentiment.score;

          // Record co-occurrences with other characters
          entities
            .filter(e => e.type === 'PERSON' && e.entity !== name)
            .forEach(other => {
              const count = context.cooccurrences.get(other.entity) || 0;
              context.cooccurrences.set(other.entity, count + 1);
            });

          // Extract potential traits and actions
          const keyPhrases = await findKeyPhrases(sentence, {
            minLength: 1,
            maxLength: 3,
            minScore: 0.2,
          });

          keyPhrases.forEach(({ phrase }) => {
            if (this.isTraitPhrase(phrase)) {
              context.traits.add(phrase);
            }
            if (this.isActionPhrase(phrase)) {
              context.actions.add(phrase);
            }
          });
        }
      }
    }

    // Filter out characters with too few mentions
    for (const [name, context] of contexts) {
      if (context.mentions.length < this.minMentions) {
        contexts.delete(name);
      } else {
        context.sentiment /= context.mentions.length; // Normalize sentiment
      }
    }

    return contexts;
  }

  private async analyzeCharacters(
    contexts: Map<string, CharacterContext>
  ): Promise<DramaticaCharacter[]> {
    const characters: DramaticaCharacter[] = [];

    for (const context of contexts.values()) {
      const character: DramaticaCharacter = {
        id: uuidv4(),
        name: context.name,
        archetype: await this.determineArchetype(context),
        motivation: await this.determineMotivation(context),
        methodology: await this.determineMethodology(context),
        evaluationStyle: await this.determineEvaluationStyle(context),
        problemSolvingStyle: await this.determineProblemSolvingStyle(context),
        relationships: [], // Will be filled later
        storyPoints: [], // Will be filled by the main analyzer
        confidence: this.calculateCharacterConfidence(context),
      };

      characters.push(character);
    }

    return characters;
  }

  private async analyzeRelationships(
    contexts: Map<string, CharacterContext>
  ): Promise<AnalyzedRelationship[]> {
    const relationships: AnalyzedRelationship[] = [];

    for (const [sourceName, sourceContext] of contexts) {
      for (const [targetName, cooccurrences] of sourceContext.cooccurrences) {
        if (contexts.has(targetName)) {
          const targetContext = contexts.get(targetName)!;
          const relationship = await this.analyzeRelationship(
            sourceContext,
            targetContext,
            cooccurrences
          );
          if (relationship) {
            relationships.push(relationship);
          }
        }
      }
    }

    return relationships;
  }

  private async analyzeRelationship(
    source: CharacterContext,
    target: CharacterContext,
    cooccurrences: number
  ): Promise<AnalyzedRelationship | null> {
    const evidence: { context: string; confidence: number }[] = [];
    let totalSentiment = 0;

    // Find sentences where both characters are mentioned
    for (const sourceMention of source.mentions) {
      const nearbyMentions = target.mentions.filter(
        m => Math.abs(m.index - sourceMention.index) <= this.contextWindow
      );

      for (const targetMention of nearbyMentions) {
        const similarity = await calculateSentenceSimilarity(
          sourceMention.sentence,
          targetMention.sentence
        );
        if (similarity > this.minConfidence) {
          evidence.push({
            context: sourceMention.sentence,
            confidence: similarity,
          });
          totalSentiment += sourceMention.sentiment;
        }
      }
    }

    if (evidence.length === 0) {
      return null;
    }

    const averageSentiment = totalSentiment / evidence.length;
    const strength = (cooccurrences * Math.abs(averageSentiment)) / source.mentions.length;

    return {
      sourceId: uuidv4(), // This should match the character's ID
      targetId: uuidv4(), // This should match the character's ID
      type: this.determineRelationshipType(averageSentiment, strength),
      strength: Math.min(1, strength),
      evidence,
    };
  }

  private isTraitPhrase(phrase: string): boolean {
    // TODO: Implement trait detection logic
    return false;
  }

  private isActionPhrase(phrase: string): boolean {
    // TODO: Implement action detection logic
    return false;
  }

  private async determineArchetype(context: CharacterContext): Promise<string | undefined> {
    // TODO: Implement archetype detection
    return undefined;
  }

  private async determineMotivation(context: CharacterContext): Promise<string | undefined> {
    // TODO: Implement motivation detection
    return undefined;
  }

  private async determineMethodology(context: CharacterContext): Promise<string | undefined> {
    // TODO: Implement methodology detection
    return undefined;
  }

  private async determineEvaluationStyle(context: CharacterContext): Promise<string | undefined> {
    // TODO: Implement evaluation style detection
    return undefined;
  }

  private async determineProblemSolvingStyle(context: CharacterContext): Promise<string | undefined> {
    // TODO: Implement problem-solving style detection
    return undefined;
  }

  private calculateCharacterConfidence(context: CharacterContext): number {
    const mentionScore = Math.min(1, context.mentions.length / (this.minMentions * 2));
    const traitScore = Math.min(1, context.traits.size / 5);
    const actionScore = Math.min(1, context.actions.size / 5);
    const cooccurrenceScore = Math.min(1, context.cooccurrences.size / 3);

    return (mentionScore + traitScore + actionScore + cooccurrenceScore) / 4;
  }

  private determineRelationshipType(sentiment: number, strength: number): string {
    if (strength < 0.3) {return 'acquaintance';}
    if (sentiment > 0.5) {return 'ally';}
    if (sentiment < -0.5) {return 'antagonist';}
    if (strength > 0.7) {return 'close';}
    return 'neutral';
  }
} 

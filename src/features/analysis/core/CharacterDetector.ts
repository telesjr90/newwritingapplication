import { NLPUtils } from '@/features/analysis/core/utils/nlpUtils';
import { logger } from '@/features/analysis/core/utils/logger';
import {
  DetectedCharacter,
  CharacterDetectionResult,
  ValidationResult,
  CharacterTrait,
  Mention,
  CharacterDetectionError
} from '@/features/analysis/core/types/dramatica';

export class CharacterDetector {
  private nlpUtils: NLPUtils;
  private nameCache: Map<string, DetectedCharacter>;
  private readonly MIN_CONFIDENCE = 0.5;
  private readonly MIN_MENTIONS = 2;
  private readonly NAME_SIMILARITY_THRESHOLD = 0.8;

  constructor() {
    this.nlpUtils = new NLPUtils();
    this.nameCache = new Map();
    logger.info('CharacterDetector initialized');
  }

  async detect(text: string): Promise<CharacterDetectionResult> {
    try {
      logger.info('Starting character detection');
      const startTime = Date.now();

      // Extract potential character names using NER
      const namedEntities = await this.nlpUtils.findNamedEntities(text);
      const personEntities = namedEntities.filter(entity => entity.type === 'PERSON');

      // Group mentions by character
      const characterMentions = this.groupMentionsByCharacter(personEntities);

      // Create character objects with confidence scores
      const characters = await this.createCharacterObjects(characterMentions, text);

      // Filter out low-confidence characters
      const filteredCharacters = characters.filter(char => 
        char.confidence >= this.MIN_CONFIDENCE && 
        char.mentions.length >= this.MIN_MENTIONS
      );

      const processingTime = Date.now() - startTime;
      logger.info(`Character detection completed in ${processingTime}ms`);

      return {
        characters: filteredCharacters,
        confidence: this.calculateOverallConfidence(filteredCharacters),
        metadata: {
          processingTime,
          textLength: text.length,
          characterCount: filteredCharacters.length
        }
      };
    } catch (error) {
      logger.error('Error during character detection:', error);
      throw new CharacterDetectionError('Failed to detect characters');
    }
  }

  async validateCharacter(character: DetectedCharacter): Promise<ValidationResult> {
    try {
      logger.info(`Validating character: ${character.name}`);

      // Check for minimum requirements
      if (!this.meetsMinimumRequirements(character)) {
        return { isValid: false, reason: 'Does not meet minimum requirements' };
      }

      // Validate name consistency
      const nameConsistency = await this.validateNameConsistency(character);
      if (!nameConsistency.isValid) {
        return nameConsistency;
      }

      // Validate mentions context
      const mentionsValidity = await this.validateMentionsContext(character);
      if (!mentionsValidity.isValid) {
        return mentionsValidity;
      }

      // Validate traits consistency
      const traitsValidity = await this.validateTraitsConsistency(character);
      if (!traitsValidity.isValid) {
        return traitsValidity;
      }

      return { isValid: true };
    } catch (error) {
      logger.error(`Error validating character ${character.name}:`, error);
      throw new CharacterDetectionError(`Failed to validate character ${character.name}`);
    }
  }

  async mergeCharacters(characters: DetectedCharacter[]): Promise<DetectedCharacter> {
    try {
      if (characters.length === 0) {
        throw new Error('No characters to merge');
      }

      if (characters.length === 1) {
        return characters[0];
      }

      logger.info(`Merging ${characters.length} characters`);

      // Merge basic properties
      const mergedCharacter: DetectedCharacter = {
        id: characters[0].id,
        name: this.selectPrimaryName(characters),
        mentions: this.mergeMentions(characters),
        confidence: this.calculateMergedConfidence(characters),
        traits: await this.mergeTraits(characters),
        archetype: await this.determineArchetype(characters)
      };

      return mergedCharacter;
    } catch (error) {
      logger.error('Error merging characters:', error);
      throw new CharacterDetectionError('Failed to merge characters');
    }
  }

  isSameCharacter(char1: DetectedCharacter, char2: DetectedCharacter): boolean {
    try {
      // Check exact name match
      if (char1.name === char2.name) {
        return true;
      }

      // Check name similarity
      const nameSimilarity = this.nlpUtils.calculateStringSimilarity(char1.name, char2.name);
      if (nameSimilarity >= this.NAME_SIMILARITY_THRESHOLD) {
        return true;
      }

      // Check for overlapping mentions
      const hasOverlappingMentions = this.checkMentionsOverlap(char1.mentions, char2.mentions);
      if (hasOverlappingMentions) {
        return true;
      }

      // Check traits similarity
      const traitsSimilarity = this.calculateTraitsSimilarity(char1.traits, char2.traits);
      if (traitsSimilarity >= this.NAME_SIMILARITY_THRESHOLD) {
        return true;
      }

      return false;
    } catch (error) {
      logger.error('Error comparing characters:', error);
      return false;
    }
  }

  private groupMentionsByCharacter(entities: any[]): Map<string, Mention[]> {
    const mentionGroups = new Map<string, Mention[]>();

    for (const entity of entities) {
      const normalizedName = this.normalizeCharacterName(entity.text);
      const mention: Mention = {
        text: entity.text,
        startIndex: entity.startIndex,
        endIndex: entity.endIndex,
        confidence: entity.confidence,
        context: entity.context
      };

      if (mentionGroups.has(normalizedName)) {
        mentionGroups.get(normalizedName)!.push(mention);
      } else {
        mentionGroups.set(normalizedName, [mention]);
      }
    }

    return mentionGroups;
  }

  private async createCharacterObjects(
    mentionGroups: Map<string, Mention[]>,
    text: string
  ): Promise<DetectedCharacter[]> {
    const characters: DetectedCharacter[] = [];

    for (const [name, mentions] of mentionGroups) {
      const traits = await this.extractCharacterTraits(mentions, text);
      const confidence = this.calculateCharacterConfidence(mentions, traits);

      const character: DetectedCharacter = {
        id: this.generateCharacterId(name),
        name,
        mentions,
        confidence,
        traits,
        archetype: await this.determineArchetype([{ name, mentions, traits } as DetectedCharacter])
      };

      characters.push(character);
      this.nameCache.set(name, character);
    }

    return characters;
  }

  private normalizeCharacterName(name: string): string {
    return name.trim().toLowerCase();
  }

  private generateCharacterId(name: string): string {
    return `char_${Buffer.from(name).toString('base64')}`;
  }

  private async extractCharacterTraits(mentions: Mention[], text: string): Promise<CharacterTrait[]> {
    const traits: CharacterTrait[] = [];
    const contexts = mentions.map(m => m.context).filter(Boolean);

    if (contexts.length === 0) {
      return traits;
    }

    // Extract traits from context using NLP
    const keyPhrases = await this.nlpUtils.findKeyPhrases(contexts.join(' '));
    const sentiments = await this.nlpUtils.analyzeSentiment(contexts.join(' '));

    for (const phrase of keyPhrases) {
      const trait: CharacterTrait = {
        name: phrase.text,
        confidence: phrase.confidence,
        sentiment: sentiments.find(s => s.text === phrase.text)?.score ?? 0,
        source: 'context_analysis'
      };
      traits.push(trait);
    }

    return traits;
  }

  private calculateCharacterConfidence(mentions: Mention[], traits: CharacterTrait[]): number {
    const mentionsConfidence = mentions.reduce((sum, m) => sum + m.confidence, 0) / mentions.length;
    const traitsConfidence = traits.reduce((sum, t) => sum + t.confidence, 0) / (traits.length || 1);

    return (mentionsConfidence * 0.7 + traitsConfidence * 0.3);
  }

  private calculateOverallConfidence(characters: DetectedCharacter[]): number {
    if (characters.length === 0) {return 0;}
    return characters.reduce((sum, char) => sum + char.confidence, 0) / characters.length;
  }

  private meetsMinimumRequirements(character: DetectedCharacter): boolean {
    return (
      character.name.length > 0 &&
      character.mentions.length >= this.MIN_MENTIONS &&
      character.confidence >= this.MIN_CONFIDENCE
    );
  }

  private async validateNameConsistency(character: DetectedCharacter): Promise<ValidationResult> {
    const nameParts = character.mentions.map(m => m.text);
    const similarities = await Promise.all(
      nameParts.map(async (name1, i) => {
        const otherNames = nameParts.slice(i + 1);
        const similarities = await Promise.all(
          otherNames.map(name2 => this.nlpUtils.calculateStringSimilarity(name1, name2))
        );
        return Math.min(...similarities, 1);
      })
    );

    const averageSimilarity = similarities.reduce((sum, sim) => sum + sim, 0) / similarities.length;
    return {
      isValid: averageSimilarity >= this.NAME_SIMILARITY_THRESHOLD,
      reason: averageSimilarity < this.NAME_SIMILARITY_THRESHOLD ? 'Inconsistent name mentions' : undefined
    };
  }

  private async validateMentionsContext(character: DetectedCharacter): Promise<ValidationResult> {
    const contexts = character.mentions
      .map(m => m.context)
      .filter(Boolean);

    if (contexts.length < 2) {
      return { isValid: true }; // Not enough context to validate
    }

    const contextSimilarities = await Promise.all(
      contexts.map(async (context1, i) => {
        const otherContexts = contexts.slice(i + 1);
        const similarities = await Promise.all(
          otherContexts.map(context2 => this.nlpUtils.calculateTextSimilarity(context1, context2))
        );
        return Math.min(...similarities, 1);
      })
    );

    const averageContextSimilarity = contextSimilarities.reduce((sum, sim) => sum + sim, 0) / contextSimilarities.length;
    return {
      isValid: averageContextSimilarity >= 0.3,
      reason: averageContextSimilarity < 0.3 ? 'Inconsistent mention contexts' : undefined
    };
  }

  private async validateTraitsConsistency(character: DetectedCharacter): Promise<ValidationResult> {
    if (!character.traits || character.traits.length < 2) {
      return { isValid: true }; // Not enough traits to validate
    }

    const traitTexts = character.traits.map(t => t.name);
    const sentiments = character.traits.map(t => t.sentiment);

    // Check for conflicting sentiments
    const sentimentVariance = this.calculateVariance(sentiments);
    if (sentimentVariance > 0.5) {
      return {
        isValid: false,
        reason: 'Inconsistent trait sentiments'
      };
    }

    // Check for semantic similarity between traits
    const traitSimilarities = await Promise.all(
      traitTexts.map(async (trait1, i) => {
        const otherTraits = traitTexts.slice(i + 1);
        const similarities = await Promise.all(
          otherTraits.map(trait2 => this.nlpUtils.calculateTextSimilarity(trait1, trait2))
        );
        return Math.max(...similarities, 0);
      })
    );

    const averageTraitSimilarity = traitSimilarities.reduce((sum, sim) => sum + sim, 0) / traitSimilarities.length;
    return {
      isValid: averageTraitSimilarity >= 0.2,
      reason: averageTraitSimilarity < 0.2 ? 'Inconsistent character traits' : undefined
    };
  }

  private calculateVariance(numbers: number[]): number {
    const mean = numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
    const squaredDiffs = numbers.map(n => Math.pow(n - mean, 2));
    return squaredDiffs.reduce((sum, sq) => sum + sq, 0) / numbers.length;
  }

  private selectPrimaryName(characters: DetectedCharacter[]): string {
    // Select the name with the highest confidence and most mentions
    return characters.reduce((primary, char) => {
      const primaryScore = primary.confidence * primary.mentions.length;
      const currentScore = char.confidence * char.mentions.length;
      return currentScore > primaryScore ? char : primary;
    }).name;
  }

  private mergeMentions(characters: DetectedCharacter[]): Mention[] {
    // Combine all mentions and remove duplicates
    const allMentions = characters.flatMap(char => char.mentions);
    return this.removeDuplicateMentions(allMentions);
  }

  private removeDuplicateMentions(mentions: Mention[]): Mention[] {
    const uniqueMentions = new Map<string, Mention>();
    
    for (const mention of mentions) {
      const key = `${mention.startIndex}-${mention.endIndex}`;
      if (!uniqueMentions.has(key) || mention.confidence > uniqueMentions.get(key)!.confidence) {
        uniqueMentions.set(key, mention);
      }
    }

    return Array.from(uniqueMentions.values());
  }

  private calculateMergedConfidence(characters: DetectedCharacter[]): number {
    // Weight confidences by number of mentions
    const totalMentions = characters.reduce((sum, char) => sum + char.mentions.length, 0);
    return characters.reduce((sum, char) => {
      const weight = char.mentions.length / totalMentions;
      return sum + (char.confidence * weight);
    }, 0);
  }

  private async mergeTraits(characters: DetectedCharacter[]): Promise<CharacterTrait[]> {
    const allTraits = characters.flatMap(char => char.traits || []);
    const traitGroups = new Map<string, CharacterTrait[]>();

    // Group similar traits
    for (const trait of allTraits) {
      let added = false;
      for (const [key, group] of traitGroups) {
        const similarity = await this.nlpUtils.calculateTextSimilarity(trait.name, key);
        if (similarity >= 0.8) {
          group.push(trait);
          added = true;
          break;
        }
      }
      if (!added) {
        traitGroups.set(trait.name, [trait]);
      }
    }

    // Merge each group into a single trait
    const mergedTraits: CharacterTrait[] = [];
    for (const group of traitGroups.values()) {
      const mergedTrait: CharacterTrait = {
        name: this.selectPrimaryTraitName(group),
        confidence: this.calculateAverageTraitConfidence(group),
        sentiment: this.calculateAverageTraitSentiment(group),
        source: 'merged_analysis'
      };
      mergedTraits.push(mergedTrait);
    }

    return mergedTraits;
  }

  private selectPrimaryTraitName(traits: CharacterTrait[]): string {
    return traits.reduce((primary, trait) => 
      trait.confidence > primary.confidence ? trait : primary
    ).name;
  }

  private calculateAverageTraitConfidence(traits: CharacterTrait[]): number {
    return traits.reduce((sum, trait) => sum + trait.confidence, 0) / traits.length;
  }

  private calculateAverageTraitSentiment(traits: CharacterTrait[]): number {
    return traits.reduce((sum, trait) => sum + trait.sentiment, 0) / traits.length;
  }

  private async determineArchetype(characters: DetectedCharacter[]): Promise<string | undefined> {
    try {
      // Combine all traits and contexts for analysis
      const traits = characters.flatMap(char => char.traits || []);
      const contexts = characters.flatMap(char => char.mentions.map(m => m.context)).filter(Boolean);

      if (traits.length === 0 && contexts.length === 0) {
        return undefined;
      }

      // Analyze combined information to determine archetype
      const combinedText = [
        ...traits.map(t => t.name),
        ...contexts
      ].join(' ');

      const classification = await this.nlpUtils.classifyText(combinedText, {
        categories: [
          'protagonist',
          'antagonist',
          'mentor',
          'ally',
          'trickster',
          'guardian',
          'herald',
          'shapeshifter'
        ]
      });

      return classification.category;
    } catch (error) {
      logger.error('Error determining archetype:', error);
      return undefined;
    }
  }

  private checkMentionsOverlap(mentions1: Mention[], mentions2: Mention[]): boolean {
    for (const m1 of mentions1) {
      for (const m2 of mentions2) {
        if (this.doMentionsOverlap(m1, m2)) {
          return true;
        }
      }
    }
    return false;
  }

  private doMentionsOverlap(m1: Mention, m2: Mention): boolean {
    return (
      (m1.startIndex >= m2.startIndex && m1.startIndex <= m2.endIndex) ||
      (m2.startIndex >= m1.startIndex && m2.startIndex <= m1.endIndex)
    );
  }

  private calculateTraitsSimilarity(traits1: CharacterTrait[], traits2: CharacterTrait[]): number {
    if (!traits1 || !traits2 || traits1.length === 0 || traits2.length === 0) {
      return 0;
    }

    const similarities = traits1.map(t1 => 
      Math.max(...traits2.map(t2 => this.nlpUtils.calculateStringSimilarity(t1.name, t2.name)))
    );

    return similarities.reduce((sum, sim) => sum + sim, 0) / similarities.length;
  }
} 

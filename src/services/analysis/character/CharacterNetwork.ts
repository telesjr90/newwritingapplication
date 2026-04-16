import { TextContext } from '@/services/analysis/character/core/TextContext';

export interface Character {
  id: string;
  name: string;
  aliases: string[];
  traits: Map<string, number>;
  firstAppearance: number;
  lastAppearance: number;
  importance: number;
  relationships: Map<string, Relationship>;
  arc: CharacterArc;
}

export interface Relationship {
  type: RelationType;
  strength: number;
  sentiment: number;
  interactions: Interaction[];
  timeline: TimelinePoint[];
  dynamicScore: number;
}

export interface Interaction {
  id: string;
  type: InteractionType;
  position: number;
  context: string;
  sentiment: number;
  intensity: number;
  characters: Set<string>;
}

export interface TimelinePoint {
  position: number;
  type: RelationType;
  sentiment: number;
  strength: number;
}

export interface CharacterArc {
  stages: ArcStage[];
  currentStage: number;
  progression: number;
  completionStatus: ArcStatus;
  emotionalJourney: EmotionalPoint[];
}

export interface ArcStage {
  name: string;
  description: string;
  startPosition: number;
  endPosition: number;
  goals: string[];
  conflicts: string[];
  resolution: string;
}

export interface EmotionalPoint {
  position: number;
  emotion: string;
  intensity: number;
  context: string;
}

export enum RelationType {
  ALLY = 'ally',
  ENEMY = 'enemy',
  FAMILY = 'family',
  FRIEND = 'friend',
  MENTOR = 'mentor',
  RIVAL = 'rival',
  ROMANTIC = 'romantic',
  SUBORDINATE = 'subordinate',
}

export enum InteractionType {
  DIALOGUE = 'dialogue',
  ACTION = 'action',
  THOUGHT = 'thought',
  PRESENCE = 'presence',
}

export enum ArcStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  STALLED = 'stalled',
}

export interface CharacterNetworkAnalyzer {
  buildNetwork(text: string, context: TextContext): Promise<CharacterNetwork>;
  analyzeRelationships(
    characters: Character[]
  ): Map<string, Map<string, Relationship>>;
  trackCharacterArcs(
    character: Character,
    interactions: Interaction[]
  ): CharacterArc;
  updateNetwork(
    network: CharacterNetwork,
    newText: string,
    context: TextContext
  ): Promise<CharacterNetwork>;
}

export interface CharacterNetwork {
  characters: Map<string, Character>;
  relationships: Map<string, Map<string, Relationship>>;
  timeline: Interaction[];
  metrics: NetworkMetrics;
}

export interface NetworkMetrics {
  density: number;
  centralCharacters: string[];
  communities: Map<string, Set<string>>;
  averageRelationshipStrength: number;
  relationshipDistribution: Map<RelationType, number>;
}

export class LiteraryCharacterAnalyzer implements CharacterNetworkAnalyzer {
  private readonly relationshipDetector: RelationshipDetector;
  private readonly arcTracker: CharacterArcTracker;
  private readonly interactionAnalyzer: InteractionAnalyzer;
  private readonly networkBuilder: NetworkBuilder;

  constructor() {
    this.relationshipDetector = new RelationshipDetector();
    this.arcTracker = new CharacterArcTracker();
    this.interactionAnalyzer = new InteractionAnalyzer();
    this.networkBuilder = new NetworkBuilder();
  }

  public async buildNetwork(
    text: string,
    context: TextContext
  ): Promise<CharacterNetwork> {
    const characters = await this.detectCharacters(text, context);
    const interactions = await this.extractInteractions(text, characters);
    const relationships = this.analyzeRelationships(
      Array.from(characters.values())
    );
    const metrics = this.calculateNetworkMetrics(characters, relationships);

    return {
      characters,
      relationships,
      timeline: interactions,
      metrics,
    };
  }

  public analyzeRelationships(
    characters: Character[]
  ): Map<string, Map<string, Relationship>> {
    const relationships = new Map<string, Map<string, Relationship>>();

    for (const char1 of characters) {
      const charRelations = new Map<string, Relationship>();
      relationships.set(char1.id, charRelations);

      for (const char2 of characters) {
        if (char1.id === char2.id) {continue;}
        const relationship = this.relationshipDetector.analyzeRelationship(
          char1,
          char2
        );
        if (relationship) {
          charRelations.set(char2.id, relationship);
        }
      }
    }

    return relationships;
  }

  public trackCharacterArcs(
    character: Character,
    interactions: Interaction[]
  ): CharacterArc {
    return this.arcTracker.trackArc(character, interactions);
  }

  public async updateNetwork(
    network: CharacterNetwork,
    newText: string,
    context: TextContext
  ): Promise<CharacterNetwork> {
    const newCharacters = await this.detectCharacters(newText, context);
    const newInteractions = await this.extractInteractions(
      newText,
      newCharacters
    );

    // Merge characters
    const updatedCharacters = new Map(network.characters);
    for (const [id, char] of newCharacters) {
      if (updatedCharacters.has(id)) {
        const existingChar = updatedCharacters.get(id)!;
        existingChar.lastAppearance = char.lastAppearance;
        existingChar.importance = Math.max(
          existingChar.importance,
          char.importance
        );
        // Merge other properties as needed
      } else {
        updatedCharacters.set(id, char);
      }
    }

    // Update relationships
    const updatedRelationships = this.analyzeRelationships(
      Array.from(updatedCharacters.values())
    );

    // Merge timeline
    const updatedTimeline = [...network.timeline, ...newInteractions].sort(
      (a, b) => a.position - b.position
    );

    // Recalculate metrics
    const metrics = this.calculateNetworkMetrics(
      updatedCharacters,
      updatedRelationships
    );

    return {
      characters: updatedCharacters,
      relationships: updatedRelationships,
      timeline: updatedTimeline,
      metrics,
    };
  }

  private async detectCharacters(
    text: string,
    context: TextContext
  ): Promise<Map<string, Character>> {
    const characters = new Map<string, Character>();
    const existingCharacters = Array.from(context.characters.all || new Set());
    const activeCharacters = Array.from(context.characters.active || new Set());

    // First, add existing characters from context
    existingCharacters.forEach(name => {
      const character = this.createCharacter(name);
      if (activeCharacters.includes(name)) {
        character.importance += 0.2; // Boost importance for active characters
      }
      characters.set(name, character);
    });

    // Then detect new characters from text
    const detectedNames = await this.extractCharacterNames(text);
    detectedNames.forEach(name => {
      if (!characters.has(name)) {
        const character = this.createCharacter(name);
        if (activeCharacters.includes(name)) {
          character.importance += 0.2;
        }
        characters.set(name, character);
      }
    });

    // Add relationship information if available
    if (context.characters.relationships) {
      for (const [sourceName, targetNames] of context.characters
        .relationships) {
        const sourceChar = characters.get(sourceName);
        if (sourceChar) {
          targetNames.forEach(targetName => {
            const targetChar = characters.get(targetName);
            if (targetChar) {
              if (!sourceChar.relationships.has(targetName)) {
                sourceChar.relationships.set(targetName, {
                  type: RelationType.ALLY, // Default type, will be refined later
                  strength: 0.5,
                  sentiment: 0,
                  interactions: [],
                  timeline: [],
                  dynamicScore: 0,
                });
              }
            }
          });
        }
      }
    }

    return characters;
  }

  private createCharacter(name: string): Character {
    return {
      id: name.toLowerCase().replace(/\s+/g, '_'),
      name,
      aliases: [],
      traits: new Map(),
      firstAppearance: 0,
      lastAppearance: 0,
      importance: 0,
      relationships: new Map(),
      arc: {
        stages: [],
        currentStage: 0,
        progression: 0,
        completionStatus: ArcStatus.NOT_STARTED,
        emotionalJourney: [],
      },
    };
  }

  private async extractCharacterNames(text: string): Promise<string[]> {
    // Implement character name extraction logic
    // This could use NLP techniques, named entity recognition, etc.
    return [];
  }

  private async extractInteractions(
    text: string,
    characters: Map<string, Character>
  ): Promise<Interaction[]> {
    return this.interactionAnalyzer.analyze(text, characters);
  }

  private calculateNetworkMetrics(
    characters: Map<string, Character>,
    relationships: Map<string, Map<string, Relationship>>
  ): NetworkMetrics {
    return this.networkBuilder.calculateMetrics(characters, relationships);
  }
}

class RelationshipDetector {
  analyzeRelationship(char1: Character, char2: Character): Relationship | null {
    const interactions = this.findCommonInteractions(char1, char2);
    if (interactions.length === 0) {
      return null;
    }

    const type = this.determineRelationType(interactions);
    const strength = this.calculateStrength(interactions);
    const sentiment = this.calculateSentiment(interactions);
    const timeline = this.buildTimeline(interactions);

    return {
      type,
      strength,
      sentiment,
      interactions,
      timeline,
      dynamicScore: this.calculateDynamicScore(timeline),
    };
  }

  private findCommonInteractions(
    char1: Character,
    char2: Character
  ): Interaction[] {
    return char1.relationships.get(char2.id)?.interactions || [];
  }

  private determineRelationType(interactions: Interaction[]): RelationType {
    const sentimentScore = this.calculateSentiment(interactions);
    const intimacyScore = this.calculateIntimacy(interactions);
    const familialScore = this.calculateFamilialScore(interactions);

    if (familialScore > 0.7) {
      return RelationType.FAMILY;
    }

    if (intimacyScore > 0.8 && sentimentScore > 0.6) {
      return RelationType.ROMANTIC;
    }

    if (sentimentScore > 0.7) {
      return RelationType.FRIEND;
    }

    if (sentimentScore > 0.5) {
      return RelationType.ALLY;
    }

    if (sentimentScore < -0.5) {
      return RelationType.ENEMY;
    }

    return RelationType.ALLY; // Default relationship type
  }

  private calculateStrength(interactions: Interaction[]): number {
    if (interactions.length === 0) {return 0;}
    return (
      interactions.reduce((sum, i) => sum + i.intensity, 0) /
      interactions.length
    );
  }

  private calculateSentiment(interactions: Interaction[]): number {
    if (interactions.length === 0) {return 0;}
    return (
      interactions.reduce((sum, i) => sum + i.sentiment, 0) /
      interactions.length
    );
  }

  private calculateIntimacy(interactions: Interaction[]): number {
    const intimateTypes = new Set([
      InteractionType.DIALOGUE,
      InteractionType.ACTION,
    ]);
    const intimateInteractions = interactions.filter(i =>
      intimateTypes.has(i.type)
    );
    return intimateInteractions.length / Math.max(interactions.length, 1);
  }

  private calculateFamilialScore(interactions: Interaction[]): number {
    // Implement familial relationship detection logic
    return 0;
  }

  private buildTimeline(interactions: Interaction[]): TimelinePoint[] {
    return interactions.map(i => ({
      position: i.position,
      type: this.determineRelationType([i]),
      sentiment: i.sentiment,
      strength: i.intensity,
    }));
  }

  private calculateDynamicScore(timeline: TimelinePoint[]): number {
    if (timeline.length < 2) {return 0;}
    let changes = 0;
    for (let i = 1; i < timeline.length; i++) {
      if (timeline[i].type !== timeline[i - 1].type) {
        changes++;
      }
    }
    return changes / (timeline.length - 1);
  }
}

class CharacterArcTracker {
  trackArc(character: Character, interactions: Interaction[]): CharacterArc {
    if (!interactions.length) {
      return {
        stages: [],
        currentStage: 0,
        progression: 0,
        completionStatus: ArcStatus.NOT_STARTED,
        emotionalJourney: [],
      };
    }

    const stages = this.identifyArcStages(character, interactions);
    const currentStage = this.determineCurrentStage(stages);
    const progression = this.calculateProgression(stages, currentStage);
    const emotionalJourney = this.trackEmotionalJourney(interactions);
    const completionStatus = this.determineCompletionStatus(progression);

    return {
      stages,
      currentStage,
      progression,
      completionStatus,
      emotionalJourney,
    };
  }

  private identifyArcStages(
    character: Character,
    interactions: Interaction[]
  ): ArcStage[] {
    const stages: ArcStage[] = [];
    const timeline = interactions.sort((a, b) => a.position - b.position);

    let currentGoals: string[] = [];
    let currentConflicts: string[] = [];
    let stageStart = timeline[0].position;
    let stageDescription = '';

    for (let i = 0; i < timeline.length; i++) {
      const interaction = timeline[i];
      const isSignificant = interaction.intensity > 0.7;

      if (isSignificant || i === timeline.length - 1) {
        stages.push({
          name: `Stage ${stages.length + 1}`,
          description: stageDescription || 'Character development stage',
          startPosition: stageStart,
          endPosition: interaction.position,
          goals: [...currentGoals],
          conflicts: [...currentConflicts],
          resolution: this.determineResolution(interaction),
        });

        stageStart = interaction.position;
        currentGoals = [];
        currentConflicts = [];
        stageDescription = '';
      }

      if (interaction.sentiment < -0.3) {
        currentConflicts.push(interaction.context);
      } else if (interaction.sentiment > 0.3) {
        currentGoals.push(interaction.context);
      }
    }

    return stages;
  }

  private determineCurrentStage(stages: ArcStage[]): number {
    return Math.max(0, stages.length - 1);
  }

  private calculateProgression(
    stages: ArcStage[],
    currentStage: number
  ): number {
    if (stages.length === 0) {return 0;}
    return currentStage / stages.length;
  }

  private trackEmotionalJourney(interactions: Interaction[]): EmotionalPoint[] {
    return interactions
      .filter(i => Math.abs(i.sentiment) > 0.3)
      .map(i => ({
        position: i.position,
        emotion: this.determineEmotion(i),
        intensity: i.intensity,
        context: i.context,
      }));
  }

  private determineEmotion(interaction: Interaction): string {
    const sentiment = interaction.sentiment;
    const intensity = interaction.intensity;

    if (sentiment > 0.7) {return 'confident';}
    if (sentiment > 0.3) {return 'hopeful';}
    if (sentiment > 0) {return 'neutral';}
    if (sentiment > -0.3) {return 'uncertain';}
    if (sentiment > -0.7) {return 'nervous';}
    return 'fearful';
  }

  private determineCompletionStatus(progression: number): ArcStatus {
    if (progression === 0) {return ArcStatus.NOT_STARTED;}
    if (progression === 1) {return ArcStatus.COMPLETED;}
    if (progression > 0.8) {return ArcStatus.IN_PROGRESS;}
    return ArcStatus.STALLED;
  }

  private determineResolution(interaction: Interaction): string {
    return interaction.sentiment > 0
      ? 'Positive resolution'
      : interaction.sentiment < 0
      ? 'Negative resolution'
      : 'Neutral resolution';
  }
}

class InteractionAnalyzer {
  async analyze(
    text: string,
    characters: Map<string, Character>
  ): Promise<Interaction[]> {
    const interactions: Interaction[] = [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const characterNames = Array.from(characters.keys());

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i];
      const involvedCharacters = this.findInvolvedCharacters(
        sentence,
        characterNames
      );

      if (involvedCharacters.size >= 2) {
        const interaction = this.createInteraction(
          sentence,
          involvedCharacters,
          i
        );
        interactions.push(interaction);
      }
    }

    return interactions;
  }

  private findInvolvedCharacters(
    sentence: string,
    characterNames: string[]
  ): Set<string> {
    const involvedCharacters = new Set<string>();
    const lowerSentence = sentence.toLowerCase();

    characterNames.forEach(name => {
      if (lowerSentence.includes(name.toLowerCase())) {
        involvedCharacters.add(name);
      }
    });

    return involvedCharacters;
  }

  private createInteraction(
    sentence: string,
    characters: Set<string>,
    position: number
  ): Interaction {
    const type = this.determineInteractionType(sentence);
    const sentiment = this.analyzeSentiment(sentence);
    const intensity = this.calculateIntensity(sentence, type);

    return {
      id: `interaction_${position}`,
      type,
      position,
      context: sentence,
      sentiment,
      intensity,
      characters,
    };
  }

  private determineInteractionType(sentence: string): InteractionType {
    const lowerSentence = sentence.toLowerCase();

    if (this.containsDialogueMarkers(lowerSentence)) {
      return InteractionType.DIALOGUE;
    }

    if (this.containsActionVerbs(lowerSentence)) {
      return InteractionType.ACTION;
    }

    if (this.containsThoughtIndicators(lowerSentence)) {
      return InteractionType.THOUGHT;
    }

    return InteractionType.PRESENCE;
  }

  private containsDialogueMarkers(sentence: string): boolean {
    return (
      sentence.includes('"') ||
      sentence.includes("'") ||
      sentence.includes('said') ||
      sentence.includes('asked') ||
      sentence.includes('replied')
    );
  }

  private containsActionVerbs(sentence: string): boolean {
    const actionVerbs = [
      'walked',
      'ran',
      'jumped',
      'moved',
      'took',
      'gave',
      'hit',
      'pushed',
      'pulled',
      'grabbed',
      'touched',
      'held',
    ];
    return actionVerbs.some(verb => sentence.includes(verb));
  }

  private containsThoughtIndicators(sentence: string): boolean {
    const thoughtWords = [
      'thought',
      'wondered',
      'considered',
      'remembered',
      'realized',
      'felt',
      'knew',
      'believed',
      'imagined',
    ];
    return thoughtWords.some(word => sentence.includes(word));
  }

  private analyzeSentiment(sentence: string): number {
    const positiveWords = [
      'happy',
      'good',
      'great',
      'love',
      'smile',
      'laugh',
      'joy',
      'pleased',
      'excited',
      'wonderful',
    ];
    const negativeWords = [
      'sad',
      'bad',
      'angry',
      'hate',
      'frown',
      'cry',
      'upset',
      'disappointed',
      'frustrated',
      'terrible',
    ];

    const lowerSentence = sentence.toLowerCase();
    let sentiment = 0;

    positiveWords.forEach(word => {
      if (lowerSentence.includes(word)) {sentiment += 0.2;}
    });

    negativeWords.forEach(word => {
      if (lowerSentence.includes(word)) {sentiment -= 0.2;}
    });

    return Math.max(-1, Math.min(1, sentiment));
  }

  private calculateIntensity(sentence: string, type: InteractionType): number {
    const intensifiers = [
      'very',
      'really',
      'extremely',
      'absolutely',
      'completely',
      'totally',
      'utterly',
      'deeply',
    ];
    const emotionalWords = [
      'furious',
      'ecstatic',
      'devastated',
      'overjoyed',
      'terrified',
      'thrilled',
      'heartbroken',
      'elated',
    ];

    const lowerSentence = sentence.toLowerCase();
    let intensity = type === InteractionType.DIALOGUE ? 0.5 : 0.3;

    intensifiers.forEach(word => {
      if (lowerSentence.includes(word)) {intensity += 0.1;}
    });

    emotionalWords.forEach(word => {
      if (lowerSentence.includes(word)) {intensity += 0.2;}
    });

    if (sentence.includes('!')) {intensity += 0.2;}
    if (sentence.includes('?')) {intensity += 0.1;}

    return Math.min(1, intensity);
  }
}

class NetworkBuilder {
  calculateMetrics(
    characters: Map<string, Character>,
    relationships: Map<string, Map<string, Relationship>>
  ): NetworkMetrics {
    const density = this.calculateDensity(characters.size, relationships);
    const centralCharacters = this.findCentralCharacters(
      characters,
      relationships
    );
    const communities = this.detectCommunities(characters, relationships);
    const averageRelationshipStrength =
      this.calculateAverageStrength(relationships);
    const relationshipDistribution = this.calculateDistribution(relationships);

    return {
      density,
      centralCharacters,
      communities,
      averageRelationshipStrength,
      relationshipDistribution,
    };
  }

  private calculateDensity(
    characterCount: number,
    relationships: Map<string, Map<string, Relationship>>
  ): number {
    if (characterCount <= 1) {return 0;}

    const maxPossibleRelationships =
      (characterCount * (characterCount - 1)) / 2;
    let actualRelationships = 0;

    relationships.forEach(charRelations => {
      actualRelationships += charRelations.size;
    });

    // Divide by 2 because each relationship is counted twice (once for each character)
    return actualRelationships / (2 * maxPossibleRelationships);
  }

  private findCentralCharacters(
    characters: Map<string, Character>,
    relationships: Map<string, Map<string, Relationship>>
  ): string[] {
    const scores = new Map<string, number>();

    characters.forEach((char, id) => {
      const charRelations = relationships.get(id) || new Map();
      let score = 0;

      charRelations.forEach(rel => {
        score += rel.strength * (1 + Math.abs(rel.sentiment));
      });

      scores.set(id, score);
    });

    // Sort characters by score and take top 20%
    const sortedChars = Array.from(scores.entries()).sort(
      (a, b) => b[1] - a[1]
    );

    const topCount = Math.max(1, Math.ceil(characters.size * 0.2));
    return sortedChars.slice(0, topCount).map(([id]) => id);
  }

  private detectCommunities(
    characters: Map<string, Character>,
    relationships: Map<string, Map<string, Relationship>>
  ): Map<string, Set<string>> {
    const communities = new Map<string, Set<string>>();
    const visited = new Set<string>();

    characters.forEach((_, charId) => {
      if (!visited.has(charId)) {
        const community = this.findCommunity(charId, relationships, visited);
        if (community.size > 0) {
          communities.set(`community_${communities.size + 1}`, community);
        }
      }
    });

    return communities;
  }

  private findCommunity(
    startCharId: string,
    relationships: Map<string, Map<string, Relationship>>,
    visited: Set<string>
  ): Set<string> {
    const community = new Set<string>();
    const queue = [startCharId];
    const STRENGTH_THRESHOLD = 0.5;

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) {continue;}

      visited.add(currentId);
      community.add(currentId);

      const charRelations = relationships.get(currentId) || new Map();
      charRelations.forEach((rel, targetId) => {
        if (!visited.has(targetId) && rel.strength >= STRENGTH_THRESHOLD) {
          queue.push(targetId);
        }
      });
    }

    return community;
  }

  private calculateAverageStrength(
    relationships: Map<string, Map<string, Relationship>>
  ): number {
    let totalStrength = 0;
    let count = 0;

    relationships.forEach(charRelations => {
      charRelations.forEach(rel => {
        totalStrength += rel.strength;
        count++;
      });
    });

    return count > 0 ? totalStrength / count : 0;
  }

  private calculateDistribution(
    relationships: Map<string, Map<string, Relationship>>
  ): Map<RelationType, number> {
    const distribution = new Map<RelationType, number>();
    Object.values(RelationType).forEach(type => {
      distribution.set(type, 0);
    });

    relationships.forEach(charRelations => {
      charRelations.forEach(rel => {
        const currentCount = distribution.get(rel.type) || 0;
        distribution.set(rel.type, currentCount + 1);
      });
    });

    // Convert to percentages
    const total = Array.from(distribution.values()).reduce(
      (sum, count) => sum + count,
      0
    );
    if (total > 0) {
      distribution.forEach((count, type) => {
        distribution.set(type, count / total);
      });
    }

    return distribution;
  }
}

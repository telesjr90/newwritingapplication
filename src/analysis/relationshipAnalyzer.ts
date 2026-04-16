import { createLogger } from '@/utils/logger';
import { Character, CharacterRelation, RelationType } from '@/types/analysis';
import * as nlp from 'compromise';

const logger = createLogger('analysis:relationshipAnalyzer');

interface RelationshipPattern {
  type: RelationType;
  patterns: RegExp[];
  weight: number;
}

export class RelationshipAnalyzer {
  private static instance: RelationshipAnalyzer;
  private relationshipPatterns: RelationshipPattern[];

  private constructor() {
    this.relationshipPatterns = [
      {
        type: 'family',
        patterns: [
          /(?:father|mother|parent|son|daughter|brother|sister|uncle|aunt|cousin)/i,
          /(?:grandfather|grandmother|grandparent|grandson|granddaughter)/i,
          /(?:related|family|blood|kin)/i,
        ],
        weight: 1.0,
      },
      {
        type: 'friend',
        patterns: [
          /(?:friend|buddy|pal|companion|confidant)/i,
          /(?:close|trust|confide|support|help)/i,
          /(?:together|shared|bond|connection)/i,
        ],
        weight: 0.8,
      },
      {
        type: 'romantic',
        patterns: [
          /(?:love|lover|partner|spouse|husband|wife)/i,
          /(?:romantic|intimate|passion|desire|attract)/i,
          /(?:kiss|embrace|date|court|marry)/i,
        ],
        weight: 0.9,
      },
      {
        type: 'rival',
        patterns: [
          /(?:rival|enemy|opponent|adversary|nemesis)/i,
          /(?:compete|fight|oppose|challenge|conflict)/i,
          /(?:against|versus|hostile|antagonize)/i,
        ],
        weight: 0.7,
      },
      {
        type: 'mentor',
        patterns: [
          /(?:mentor|teacher|guide|master|instructor)/i,
          /(?:teach|train|instruct|guide|advise)/i,
          /(?:learn|study|apprentice|pupil|student)/i,
        ],
        weight: 0.8,
      },
    ];
  }

  public static getInstance(): RelationshipAnalyzer {
    if (!RelationshipAnalyzer.instance) {
      RelationshipAnalyzer.instance = new RelationshipAnalyzer();
    }
    return RelationshipAnalyzer.instance;
  }

  public async analyzeRelationships(characters: Character[], text: string): Promise<void> {
    try {
      // Clear existing relationships
      characters.forEach(char => char.relationships = []);

      // Analyze relationships between each pair of characters
      for (let i = 0; i < characters.length; i++) {
        for (let j = i + 1; j < characters.length; j++) {
          const char1 = characters[i];
          const char2 = characters[j];

          const relationship = await this.analyzeCharacterPair(char1, char2, text);
          if (relationship) {
            // Add bidirectional relationships
            char1.relationships.push(relationship);
            char2.relationships.push({
              ...relationship,
              characterId: char1.id,
            });
          }
        }
      }

      logger.info(`Analyzed relationships between ${characters.length} characters`);
    } catch (error) {
      logger.error('Relationship analysis failed:', error);
      throw error;
    }
  }

  private async analyzeCharacterPair(char1: Character, char2: Character, text: string): Promise<CharacterRelation | null> {
    const relationshipContext = this.extractRelationshipContext(text, char1.name, char2.name);
    if (!relationshipContext.length) return null;

    const relationships = await Promise.all(
      relationshipContext.map(context => this.detectRelationshipType(context))
    );

    // Aggregate relationship types and calculate confidence
    const typeScores = new Map<RelationType, number>();
    let totalScore = 0;

    relationships.forEach(rel => {
      if (rel) {
        const currentScore = typeScores.get(rel.type) || 0;
        typeScores.set(rel.type, currentScore + rel.confidence);
        totalScore += rel.confidence;
      }
    });

    if (totalScore === 0) return null;

    // Find the dominant relationship type
    let dominantType: RelationType = 'unknown';
    let highestScore = 0;

    typeScores.forEach((score, type) => {
      if (score > highestScore) {
        highestScore = score;
        dominantType = type;
      }
    });

    const strength = Math.min(1, totalScore / relationships.length);
    const interactions = this.countInteractions(text, char1.name, char2.name);

    return {
      characterId: char2.id,
      type: dominantType,
      strength,
      interactions,
      context: relationshipContext[0], // Store the most relevant context
    };
  }

  private extractRelationshipContext(text: string, name1: string, name2: string): string[] {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    return sentences.filter(sentence => 
      sentence.includes(name1) && sentence.includes(name2)
    );
  }

  private async detectRelationshipType(context: string): Promise<{ type: RelationType; confidence: number } | null> {
    let highestConfidence = 0;
    let detectedType: RelationType = 'unknown';

    for (const pattern of this.relationshipPatterns) {
      const confidence = this.calculatePatternConfidence(context, pattern);
      if (confidence > highestConfidence) {
        highestConfidence = confidence;
        detectedType = pattern.type;
      }
    }

    return highestConfidence > 0
      ? { type: detectedType, confidence: highestConfidence }
      : null;
  }

  private calculatePatternConfidence(context: string, pattern: RelationshipPattern): number {
    const matches = pattern.patterns.reduce((count, regex) => {
      return count + (context.match(regex) || []).length;
    }, 0);

    return matches * pattern.weight;
  }

  private countInteractions(text: string, name1: string, name2: string): number {
    const pattern = new RegExp(
      `${name1}[^.!?]*${name2}|${name2}[^.!?]*${name1}`,
      'gi'
    );
    return (text.match(pattern) || []).length;
  }

  public async analyzeGroupDynamics(characters: Character[]): Promise<{
    centralCharacters: string[];
    groups: Array<{ members: string[]; type: string }>;
  }> {
    const centralityScores = new Map<string, number>();
    const relationships = new Map<string, Set<string>>();

    // Calculate centrality scores and build relationship graph
    characters.forEach(char => {
      let score = 0;
      const connections = new Set<string>();

      char.relationships.forEach(rel => {
        score += rel.strength;
        connections.add(rel.characterId);
      });

      centralityScores.set(char.id, score);
      relationships.set(char.id, connections);
    });

    // Identify central characters (top 20% by centrality)
    const sortedChars = Array.from(centralityScores.entries())
      .sort(([, a], [, b]) => b - a);
    const centralCount = Math.max(1, Math.ceil(characters.length * 0.2));
    const centralCharacters = sortedChars
      .slice(0, centralCount)
      .map(([id]) => id);

    // Identify groups using community detection
    const groups = this.detectCommunities(relationships);

    return {
      centralCharacters,
      groups: groups.map(group => ({
        members: Array.from(group),
        type: this.determineGroupType(group, characters),
      })),
    };
  }

  private detectCommunities(relationships: Map<string, Set<string>>): Set<string>[] {
    const visited = new Set<string>();
    const communities: Set<string>[] = [];

    for (const [char] of relationships) {
      if (visited.has(char)) continue;

      const community = new Set<string>();
      const queue = [char];

      while (queue.length > 0) {
        const current = queue.shift()!;
        if (visited.has(current)) continue;

        visited.add(current);
        community.add(current);

        const connections = relationships.get(current) || new Set();
        for (const connected of connections) {
          if (!visited.has(connected)) {
            queue.push(connected);
          }
        }
      }

      if (community.size > 0) {
        communities.push(community);
      }
    }

    return communities;
  }

  private determineGroupType(group: Set<string>, characters: Character[]): string {
    const groupMembers = characters.filter(char => group.has(char.id));
    const relationships = groupMembers.flatMap(char => char.relationships);

    // Count relationship types within the group
    const typeCounts = new Map<RelationType, number>();
    relationships.forEach(rel => {
      if (group.has(rel.characterId)) {
        const count = typeCounts.get(rel.type) || 0;
        typeCounts.set(rel.type, count + 1);
      }
    });

    // Determine dominant relationship type
    let dominantType: RelationType = 'unknown';
    let maxCount = 0;

    typeCounts.forEach((count, type) => {
      if (count > maxCount) {
        maxCount = count;
        dominantType = type;
      }
    });

    return dominantType;
  }
}

export const relationshipAnalyzer = RelationshipAnalyzer.getInstance(); 
import { Character, CharacterRole, CharacterTrait, Relationship } from '@/services/analysis/character/types';

interface NameMatch {
  name: string;
  index: number;
  context: string;
}

export class CharacterAnalyzer {
  private static readonly ROLE_INDICATORS = {
    protagonist: ['main', 'hero', 'protagonist', 'central', 'primary'],
    antagonist: ['villain', 'enemy', 'antagonist', 'opponent', 'rival'],
    supporting: ['friend', 'ally', 'helper', 'assistant', 'companion']
  };

  private static readonly TRAIT_PATTERNS = {
    brave: ['brave', 'courageous', 'fearless', 'bold'],
    intelligent: ['smart', 'intelligent', 'clever', 'wise', 'brilliant'],
    kind: ['kind', 'gentle', 'caring', 'compassionate', 'generous'],
    ambitious: ['ambitious', 'determined', 'driven', 'motivated'],
    mysterious: ['mysterious', 'enigmatic', 'secretive', 'cryptic']
  };

  public async analyzeCharacters(text: string): Promise<Character[]> {
    const names = this.detectNames(text);
    const characters: Character[] = [];

    for (const nameMatch of names) {
      const role = this.determineRole(text, nameMatch);
      const traits = this.detectTraits(text, nameMatch);
      const relationships = this.findRelationships(text, nameMatch, names);

      characters.push({
        name: nameMatch.name,
        role,
        traits,
        relationships,
        arc: {
          startingPoint: '',  // To be implemented
          endingPoint: '',    // To be implemented
          progression: []     // To be implemented
        }
      });
    }

    return characters;
  }

  private detectNames(text: string): NameMatch[] {
    const namePattern = /[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*/g;
    const matches: NameMatch[] = [];
    let match;

    while ((match = namePattern.exec(text)) !== null) {
      const name = match[0];
      const start = Math.max(0, match.index - 50);
      const end = Math.min(text.length, match.index + name.length + 50);

      matches.push({
        name,
        index: match.index,
        context: text.slice(start, end)
      });
    }

    // Filter out false positives (common words that start with capitals)
    return matches.filter(m => !this.isCommonWord(m.name));
  }

  private determineRole(text: string, nameMatch: NameMatch): CharacterRole {
    const context = text.slice(
      Math.max(0, nameMatch.index - 200),
      Math.min(text.length, nameMatch.index + 200)
    ).toLowerCase();

    for (const [role, indicators] of Object.entries(CharacterAnalyzer.ROLE_INDICATORS)) {
      if (indicators.some(indicator => context.includes(indicator))) {
        return role as CharacterRole;
      }
    }

    return 'supporting';  // Default role
  }

  private detectTraits(text: string, nameMatch: NameMatch): CharacterTrait[] {
    const traits: CharacterTrait[] = [];
    const context = text.slice(
      Math.max(0, nameMatch.index - 300),
      Math.min(text.length, nameMatch.index + 300)
    ).toLowerCase();

    for (const [trait, patterns] of Object.entries(CharacterAnalyzer.TRAIT_PATTERNS)) {
      if (patterns.some(pattern => context.includes(pattern))) {
        traits.push({
          trait,
          confidence: this.calculateTraitConfidence(context, patterns),
          evidence: this.findTraitEvidence(context, patterns)
        });
      }
    }

    return traits;
  }

  private findRelationships(text: string, nameMatch: NameMatch, allNames: NameMatch[]): Relationship[] {
    const relationships: Relationship[] = [];
    const relationshipIndicators = {
      friend: ['friend', 'ally', 'companion'],
      enemy: ['enemy', 'rival', 'opponent'],
      mentor: ['mentor', 'teacher', 'guide'],
      family: ['father', 'mother', 'brother', 'sister', 'parent', 'child']
    };

    for (const otherName of allNames) {
      if (otherName.name === nameMatch.name) {continue;}

      const context = text.slice(
        Math.min(nameMatch.index, otherName.index) - 100,
        Math.max(nameMatch.index, otherName.index) + 100
      ).toLowerCase();

      for (const [type, indicators] of Object.entries(relationshipIndicators)) {
        if (indicators.some(indicator => context.includes(indicator))) {
          relationships.push({
            characterId: otherName.name,
            type: type as 'friend' | 'enemy' | 'mentor' | 'family',
            strength: this.calculateRelationshipStrength(context),
            description: this.generateRelationshipDescription(context, type)
          });
          break;
        }
      }
    }

    return relationships;
  }

  private calculateTraitConfidence(context: string, patterns: string[]): number {
    const matches = patterns.reduce((count, pattern) => {
      const regex = new RegExp(pattern, 'gi');
      return count + (context.match(regex)?.length || 0);
    }, 0);
    return Math.min(1, matches / 3);  // Normalize to [0,1]
  }

  private findTraitEvidence(context: string, patterns: string[]): string[] {
    const evidence: string[] = [];
    const sentences = context.match(/[^.!?]+[.!?]+/g) || [];

    for (const sentence of sentences) {
      if (patterns.some(pattern => sentence.includes(pattern))) {
        evidence.push(sentence.trim());
      }
    }

    return evidence.slice(0, 3);  // Return up to 3 pieces of evidence
  }

  private calculateRelationshipStrength(context: string): number {
    const positiveIndicators = ['close', 'strong', 'deep', 'loyal', 'trusted'];
    const negativeIndicators = ['distant', 'weak', 'strained', 'hostile', 'distrustful'];

    let strength = 0.5;  // Default neutral strength

    positiveIndicators.forEach(indicator => {
      if (context.includes(indicator)) {strength += 0.1;}
    });

    negativeIndicators.forEach(indicator => {
      if (context.includes(indicator)) {strength -= 0.1;}
    });

    return Math.max(0, Math.min(1, strength));
  }

  private generateRelationshipDescription(context: string, type: string): string {
    const sentence = context.match(/[^.!?]+[.!?]+/g)?.find(s =>
      s.toLowerCase().includes(type)
    );
    return sentence?.trim() || `${type} relationship`;
  }

  private isCommonWord(word: string): boolean {
    const commonWords = new Set([
      'The', 'This', 'That', 'There', 'They', 'Then', 'Today', 'Tomorrow',
      'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
    ]);
    return commonWords.has(word);
  }
}

/* eslint-disable @typescript-eslint/no-unused-vars */
import { Character, CharacterAnalysis } from '@/types/analysis';
import { DramaticaArchetype } from './types';

export interface ArchetypeAnalysisResult {
  name: string;
  archetype: string;
  motivation: string;
  methodology: string;
  evaluation: string;
  purpose: string;
  traits: string[];
  relationships: Array<{
    character: string;
    dynamic: string;
    conflict: string;
  }>;
}

export class ArchetypeAnalyzer {
  private text: string;
  private characterAnalysis: CharacterAnalysis;

  constructor(text: string, characterAnalysis: CharacterAnalysis) {
    this.text = text;
    this.characterAnalysis = characterAnalysis;
  }

  public async analyzeArchetypes(): Promise<ArchetypeAnalysisResult[]> {
    return this.characterAnalysis.characters.map(character => {
      const archetype = this.determineArchetype(character);
      const characteristics = this.analyzeCharacteristics(character, archetype);
      const relationships = this.analyzeRelationships(character);

      return {
        name: character.name,
        archetype,
        ...characteristics,
        traits: character.traits,
        relationships
      };
    });
  }

  private determineArchetype(character: Character): string {
    // Determine archetype based on character traits and relationships
    const archetypeScores = {
      protagonist: 0,
      antagonist: 0,
      guardian: 0,
      contagonist: 0,
      reason: 0,
      emotion: 0,
      sidekick: 0,
      skeptic: 0
    };

    // Score based on traits
    character.traits.forEach(trait => {
      if (/caring|protective|supportive/i.test(trait)) archetypeScores.guardian++;
      if (/playful|curious|emotional/i.test(trait)) archetypeScores.emotion++;
      if (/demanding|challenging/i.test(trait)) archetypeScores.contagonist++;
      if (/logical|analytical/i.test(trait)) archetypeScores.reason++;
    });

    // Score based on relationships
    this.characterAnalysis.relationships.forEach(rel => {
      if (rel.source === character.name || rel.target === character.name) {
        if (rel.type === 'family' && rel.strength > 0.8) archetypeScores.guardian++;
        if (rel.type === 'friend' && rel.strength > 0.7) archetypeScores.sidekick++;
      }
    });

    // Return archetype with highest score
    return Object.entries(archetypeScores)
      .reduce((a, b) => a[1] > b[1] ? a : b)[0];
  }

  private analyzeCharacteristics(
    character: Character,
    archetype: string
  ): {
    motivation: string;
    methodology: string;
    evaluation: string;
    purpose: string;
  } {
    // Define characteristic patterns based on archetype
    const characteristicPatterns = {
      protagonist: {
        motivation: [/pursue/i, /achieve/i, /desire/i, /want/i],
        methodology: [/direct/i, /confront/i, /lead/i, /act/i],
        evaluation: [/consider/i, /weigh/i, /judge/i, /assess/i],
        purpose: [/growth/i, /success/i, /victory/i, /triumph/i]
      },
      guardian: {
        motivation: [/protect/i, /guide/i, /teach/i, /help/i],
        methodology: [/support/i, /assist/i, /mentor/i, /aid/i],
        evaluation: [/advise/i, /counsel/i, /guide/i, /instruct/i],
        purpose: [/wisdom/i, /guidance/i, /protection/i, /support/i]
      },
      emotion: {
        motivation: [/feel/i, /experience/i, /sense/i, /intuit/i],
        methodology: [/react/i, /respond/i, /express/i, /emote/i],
        evaluation: [/sense/i, /perceive/i, /feel/i, /intuit/i],
        purpose: [/passion/i, /feeling/i, /expression/i, /emotion/i]
      }
    };

    const patterns = characteristicPatterns[archetype as keyof typeof characteristicPatterns] || 
      characteristicPatterns.protagonist;

    const findStrongestMatch = (
      patterns: RegExp[]
    ): string => {
      const paragraphs = this.text.split(/\n\s*\n/);
      const characterParagraphs = paragraphs.filter(p => 
        p.includes(character.name)
      );

      for (const paragraph of characterParagraphs) {
        for (const pattern of patterns) {
          if (pattern.test(paragraph)) {
            return paragraph.match(/[^.!?]+[.!?]+/g)?.[0].trim() || 
              'Undetermined';
          }
        }
      }
      return 'Undetermined';
    };

    return {
      motivation: findStrongestMatch(patterns.motivation),
      methodology: findStrongestMatch(patterns.methodology),
      evaluation: findStrongestMatch(patterns.evaluation),
      purpose: findStrongestMatch(patterns.purpose)
    };
  }

  private analyzeRelationships(character: Character): Array<{
    character: string;
    dynamic: string;
    conflict: string;
  }> {
    return character.relationships.map(relatedCharName => {
      const relationship = this.characterAnalysis.relationships.find(
        r => (r.source === character.name && r.target === relatedCharName) ||
             (r.target === character.name && r.source === relatedCharName)
      );

      const otherCharacter = this.characterAnalysis.characters.find(
        c => c.name === relatedCharName
      );

      if (!relationship || !otherCharacter) {
        return {
          character: relatedCharName,
          dynamic: 'Unknown',
          conflict: 'Unknown'
        };
      }

      return {
        character: relatedCharName,
        dynamic: this.determineDynamic(relationship),
        conflict: this.determineConflict(relationship, character.name, otherCharacter)
      };
    });
  }

  private determineDynamic(relationship: {
    type: string;
    strength: number;
  }): string {
    if (relationship.type === 'family' && relationship.strength > 0.8) {
      return 'Bond';
    }
    if (relationship.type === 'friend' && relationship.strength > 0.7) {
      return 'Alliance';
    }
    if (relationship.strength < 0.3) {
      return 'Tension';
    }
    return 'Neutral';
  }

  private determineConflict(
    relationship: { type: string; strength: number },
    characterName: string,
    otherCharacter: Character
  ): string {
    // Look for conflict patterns in text
    const paragraphs = this.text.split(/\n\s*\n/);
    const sharedParagraphs = paragraphs.filter(p => 
      p.includes(characterName) && p.includes(otherCharacter.name)
    );

    const conflictPatterns = [
      /argue/i, /fight/i, /disagree/i, /oppose/i,
      /conflict/i, /tension/i, /struggle/i
    ];

    for (const paragraph of sharedParagraphs) {
      for (const pattern of conflictPatterns) {
        if (pattern.test(paragraph)) {
          const match = paragraph.match(/[^.!?]+[.!?]+/g);
          return match?.[0].trim() || 'No apparent conflict';
        }
      }
    }

    return 'No apparent conflict';
  }
} 
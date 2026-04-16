import { Character, Relationship } from '@/services/types/character';
import { ThroughlineAnalysis } from '@/services/types/throughline';

interface NLPAnalysisResult {
  suggestedTraits: string[];
  suggestedRelationships: Array<{
    targetCharacterId: string;
    type: Relationship['type'];
    strength: number;
    dynamics: string[];
  }>;
}

export const nlpService = {
  async analyzeCharacter(
    name: string,
    context: string,
    existingCharacters: Character[]
  ): Promise<NLPAnalysisResult> {
    try {
      const response = await fetch('/api/nlp/analyze-character', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          context,
          existingCharacters: existingCharacters.map(char => ({
            id: char.id,
            name: char.name,
            role: char.role,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error('NLP analysis failed');
      }

      return await response.json();
    } catch (error) {
      console.error('NLP analysis error:', error);
      return {
        suggestedTraits: [],
        suggestedRelationships: [],
      };
    }
  },

  async analyzeRelationships(
    characters: Character[],
    context: string
  ): Promise<Relationship[]> {
    try {
      const response = await fetch('/api/nlp/analyze-relationships', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          characters: characters.map(char => ({
            id: char.id,
            name: char.name,
            role: char.role,
          })),
          context,
        }),
      });

      if (!response.ok) {
        throw new Error('Relationship analysis failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Relationship analysis error:', error);
      return [];
    }
  },

  async analyzeThroughlines(context: string): Promise<ThroughlineAnalysis> {
    try {
      const response = await fetch('/api/nlp/analyze-throughlines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          context,
        }),
      });

      if (!response.ok) {
        throw new Error('Throughline analysis failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Throughline analysis error:', error);
      return {
        throughlines: [],
        connections: [],
      };
    }
  },
};

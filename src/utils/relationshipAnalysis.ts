import { CharacterRelationshipAnalysis } from '@/utils/types/characterRelationships';

export const analyzeRelationships = (analysis: CharacterRelationshipAnalysis) => {
  const feedback: string[] = [];

  // Example checks for feedback
  analysis.characters.forEach((character) => {
    const relatedCharacters = analysis.relationships[character.id] || [];
    if (relatedCharacters.length < 1) {
      feedback.push(`${character.name} has no relationships defined.`);
    }
  });

  // Additional checks can be added here

  return feedback;
}; 

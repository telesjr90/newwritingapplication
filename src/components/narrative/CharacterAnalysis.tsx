import React, { useState } from 'react';
import { CharacterRelationships } from '@/components/narrative/chat/CharacterRelationships';
import { RelationshipDetails } from '@/components/narrative/chat/RelationshipDetails';
import type { CharacterNode } from '@/components/narrative/types/character';

interface CharacterAnalysisProps {
  characters: CharacterNode[];
}

export const CharacterAnalysis: React.FC<CharacterAnalysisProps> = ({ characters }) => {
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterNode | null>(null);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Character Analysis</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Character Network Visualization */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4">Character Relationships</h3>
          <CharacterRelationships 
            characters={characters}
            onCharacterSelect={setSelectedCharacter}
          />
        </div>

        {/* Character Details Panel */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4">Character Details</h3>
          {selectedCharacter ? (
            <RelationshipDetails 
              character={selectedCharacter}
              characters={characters}
            />
          ) : (
            <div className="text-gray-500 text-center py-8">
              Select a character to view details
            </div>
          )}
        </div>
      </div>
    </div>
  );
}; 

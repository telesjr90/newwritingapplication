import React from 'react';
import type { Character } from 'src/types/analysis';

interface CharactersComponentProps {
  characters: Character[];
}

export const CharactersComponent: React.FC<CharactersComponentProps> = ({ characters }) => (
  <div>
    <h3>Characters</h3>
    {characters.map(char => (
      <div key={char.id}>
        <h4>{char.name}</h4>
        <p>Mentions: {char.mentions}</p>
        <p>Traits: {char.traits.join(', ')}</p>
      </div>
    ))}
  </div>
);

import React, { useState } from 'react';
import { database } from '@/components/muse/firebaseConfig';
import { CharacterArc } from '@/components/muse/types/character';

const CharacterArcEditor: React.FC = () => {
  const [characterId, setCharacterId] = useState('');
  const [description, setDescription] = useState('');
  const [progression, setProgression] = useState<{ point: string; status: string }[]>([]);
  const [connections, setConnections] = useState<string[]>([]);

  const handleAddArc = () => {
    const newArc: CharacterArc = {
      id: Date.now().toString(),
      characterId,
      description,
      progression,
      connections,
    };
    database.ref('characterArcs').push(newArc); // Save to Firebase
    // Reset fields
    setCharacterId('');
    setDescription('');
    setProgression([]);
    setConnections([]);
  };

  return (
    <div>
      <h2>Character Arc Editor</h2>
      <input
        type="text"
        value={characterId}
        onChange={(e) => setCharacterId(e.target.value)}
        placeholder="Character ID"
      />
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Arc Description"
      />
      {/* Add UI for progression and connections */}
      <button onClick={handleAddArc}>Add Character Arc</button>
    </div>
  );
};

export default CharacterArcEditor; 

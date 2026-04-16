import React from 'react';
import useCharacterStore from '@/components/panels/store/characterStore';

const CharacterDetails: React.FC = () => {
  const { characters, selectedCharacterId } = useCharacterStore();

  const selectedCharacter = characters.find(
    char => char.id === selectedCharacterId
  );

  if (!selectedCharacter) {return null;}

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">{selectedCharacter.name}</h2>

      <div className="mb-4">
        <h3 className="font-semibold mb-2">Role</h3>
        <p className="capitalize">{selectedCharacter.role}</p>
      </div>

      <div className="mb-4">
        <h3 className="font-semibold mb-2">Traits</h3>
        <ul className="list-disc pl-4">
          {selectedCharacter.traits.map((trait, i) => (
            <li key={i}>{trait}</li>
          ))}
        </ul>
      </div>

      <div className="mb-4">
        <h3 className="font-semibold mb-2">Character Arc</h3>
        <div className="space-y-2">
          <p>
            <span className="font-medium">Starting Point:</span>{' '}
            {selectedCharacter.arc.startingPoint}
          </p>
          <p>
            <span className="font-medium">Mid Point:</span>{' '}
            {selectedCharacter.arc.midPoint}
          </p>
          <p>
            <span className="font-medium">End Point:</span>{' '}
            {selectedCharacter.arc.endPoint}
          </p>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Relationships</h3>
        <ul className="space-y-2">
          {selectedCharacter.relationships.map((rel, i) => {
            const targetChar = characters.find(
              c => c.id === rel.targetCharacterId
            );
            return (
              <li key={i} className="flex justify-between items-center">
                <span>{targetChar?.name}</span>
                <span className="capitalize text-sm text-gray-600">
                  {rel.type}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default CharacterDetails;

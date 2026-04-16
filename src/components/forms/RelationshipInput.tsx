import React, { useState } from 'react';
import { Character, Relationship } from '@/components/forms/types/character';

interface RelationshipInputProps {
  relationships: Relationship[];
  characters: Character[];
  currentCharacterId?: string;
  onChange: (relationships: Relationship[]) => void;
}

export const RelationshipInput: React.FC<RelationshipInputProps> = ({
  relationships,
  characters,
  currentCharacterId,
  onChange,
}) => {
  const [selectedCharacter, setSelectedCharacter] = useState('');
  const [selectedType, setSelectedType] =
    useState<Relationship['type']>('neutral');
  const [strength, setStrength] = useState(0.5);

  const availableCharacters = characters.filter(
    char => char.id !== currentCharacterId
  );

  const handleAddRelationship = () => {
    if (selectedCharacter) {
      const newRelationship: Relationship = {
        targetCharacterId: selectedCharacter,
        type: selectedType,
        strength,
        dynamics: [],
      };

      onChange([...relationships, newRelationship]);
      setSelectedCharacter('');
      setSelectedType('neutral');
      setStrength(0.5);
    }
  };

  const handleRemoveRelationship = (targetId: string) => {
    onChange(relationships.filter(rel => rel.targetCharacterId !== targetId));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Character
          </label>
          <select
            value={selectedCharacter}
            onChange={e => setSelectedCharacter(e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">Select a character</option>
            {availableCharacters.map(char => (
              <option key={char.id} value={char.id}>
                {char.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Type
          </label>
          <select
            value={selectedType}
            onChange={e =>
              setSelectedType(e.target.value as Relationship['type'])
            }
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="ally">Ally</option>
            <option value="enemy">Enemy</option>
            <option value="neutral">Neutral</option>
            <option value="family">Family</option>
            <option value="romantic">Romantic</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700">
            Relationship Strength
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={strength}
            onChange={e => setStrength(parseFloat(e.target.value))}
            className="mt-1 block w-full"
          />
          <div className="mt-1 flex justify-between text-xs text-gray-500">
            <span>Weak</span>
            <span>Strong</span>
          </div>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={handleAddRelationship}
          disabled={!selectedCharacter}
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-300"
        >
          Add Relationship
        </button>
      </div>

      <ul className="space-y-2">
        {relationships.map(rel => {
          const targetChar = characters.find(
            char => char.id === rel.targetCharacterId
          );
          return (
            <li
              key={rel.targetCharacterId}
              className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2"
            >
              <div>
                <span className="font-medium">{targetChar?.name}</span>
                <span className="ml-2 text-sm text-gray-500">
                  ({rel.type}, {Math.round(rel.strength * 100)}% strength)
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveRelationship(rel.targetCharacterId)}
                className="text-gray-400 hover:text-red-500"
              >
                <span className="sr-only">Remove relationship</span>
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

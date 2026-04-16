import {
  Character,
  CharacterTrait,
  RelationType,
  Relationship,
} from '@/features/characters/types/character';
import { useCharacterMapping } from '@/hooks/useCharacterMapping';
import React, { useCallback, useEffect, useState } from 'react';

interface CharacterEditorProps {
  characterId: string | null;
  onClose?: () => void;
}

export const CharacterEditor: React.FC<CharacterEditorProps> = ({ characterId, onClose }) => {
  const {
    characters,
    loading,
    error,
    updateCharacter,
    createRelationship,
    updateRelationship,
    deleteRelationship,
  } = useCharacterMapping();

  const [character, setCharacter] = useState<Character | null>(null);
  const [editMode, setEditMode] = useState<'basic' | 'traits' | 'relationships'>('basic');

  // Find and set the current character when characterId changes
  useEffect(() => {
    if (characterId) {
      const found = characters.find(c => c.id === characterId);
      setCharacter(found || null);
    } else {
      setCharacter(null);
    }
  }, [characterId, characters]);

  const handleBasicInfoUpdate = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!character) {
        return;
      }

      const formData = new FormData(e.currentTarget);
      const updates = {
        name: formData.get('name') as string,
        attributes: new Map(character.attributes),
      };

      await updateCharacter(character.id, updates);
    },
    [character, updateCharacter]
  );

  const handleTraitUpdate = useCallback(
    async (trait: CharacterTrait, value: number) => {
      if (!character) {
        return;
      }

      const updatedTraits = character.traits.map(t =>
        t.name === trait.name ? { ...t, value } : t
      );

      await updateCharacter(character.id, { traits: updatedTraits });
    },
    [character, updateCharacter]
  );

  const handleRelationshipUpdate = useCallback(
    async (targetId: string, updates: Partial<Relationship>) => {
      if (!character) {
        return;
      }

      const existingRelationship = character.relationships.find(r => r.targetId === targetId);
      if (existingRelationship) {
        await updateRelationship(character.id, targetId, updates);
      } else {
        await createRelationship(character.id, {
          targetId,
          type: (updates.type as RelationType) || 'colleague',
          strength: updates.strength || 0.5,
          attributes: new Map(),
          interactions: [],
          evolution: {
            stages: [],
            trend: 'stable',
          },
          conflicts: [],
        });
      }
    },
    [character, createRelationship, updateRelationship]
  );

  if (loading) {
    return <div>Loading...</div>;
  }
  if (error) {
    return <div>Error: {error}</div>;
  }
  if (!character) {
    return <div>No character selected</div>;
  }

  return (
    <div className="character-editor p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">{character.name}</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setEditMode('basic')}
            className={`px-3 py-1 rounded ${
              editMode === 'basic' ? 'bg-blue-500 text-white' : 'bg-gray-200'
            }`}
          >
            Basic Info
          </button>
          <button
            onClick={() => setEditMode('traits')}
            className={`px-3 py-1 rounded ${
              editMode === 'traits' ? 'bg-blue-500 text-white' : 'bg-gray-200'
            }`}
          >
            Traits
          </button>
          <button
            onClick={() => setEditMode('relationships')}
            className={`px-3 py-1 rounded ${
              editMode === 'relationships' ? 'bg-blue-500 text-white' : 'bg-gray-200'
            }`}
          >
            Relationships
          </button>
          {onClose && (
            <button onClick={onClose} className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300">
              Close
            </button>
          )}
        </div>
      </div>

      {editMode === 'basic' && (
        <form onSubmit={handleBasicInfoUpdate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              name="name"
              defaultValue={character.name}
              className="w-full px-3 py-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Attributes</label>
            {Array.from(character.attributes.entries()).map(([key, value]) => (
              <div key={key} className="flex gap-2 mb-2">
                <input
                  type="text"
                  defaultValue={key}
                  className="flex-1 px-3 py-2 border rounded"
                  placeholder="Attribute name"
                />
                <input
                  type="text"
                  defaultValue={value}
                  className="flex-1 px-3 py-2 border rounded"
                  placeholder="Attribute value"
                />
              </div>
            ))}
          </div>
          <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded">
            Save Changes
          </button>
        </form>
      )}

      {editMode === 'traits' && (
        <div className="space-y-4">
          {character.traits.map(trait => (
            <div key={trait.name} className="border p-4 rounded">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium">{trait.name}</h3>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={trait.value}
                  onChange={e => handleTraitUpdate(trait, parseFloat(e.target.value))}
                  className="w-48"
                />
              </div>
              <div className="text-sm text-gray-600">
                Evidence: {trait.evidence.length} references
              </div>
            </div>
          ))}
        </div>
      )}

      {editMode === 'relationships' && (
        <div className="space-y-4">
          {characters
            .filter(c => c.id !== character.id)
            .map(otherChar => {
              const relationship = character.relationships.find(r => r.targetId === otherChar.id);

              return (
                <div key={otherChar.id} className="border p-4 rounded">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium">{otherChar.name}</h3>
                    <select
                      value={relationship?.type || 'none'}
                      onChange={e =>
                        handleRelationshipUpdate(otherChar.id, {
                          type: e.target.value as RelationType,
                        })
                      }
                      className="px-3 py-1 border rounded"
                    >
                      <option value="none">No Relationship</option>
                      <option value="friend">Friend</option>
                      <option value="enemy">Enemy</option>
                      <option value="family">Family</option>
                      <option value="colleague">Colleague</option>
                      <option value="romantic">Romantic</option>
                      <option value="mentor">Mentor</option>
                      <option value="rival">Rival</option>
                    </select>
                  </div>
                  {relationship && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <label className="text-sm">Strength:</label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={relationship.strength}
                          onChange={e =>
                            handleRelationshipUpdate(otherChar.id, {
                              strength: parseFloat(e.target.value),
                            })
                          }
                          className="flex-1"
                        />
                      </div>
                      <button
                        onClick={() => deleteRelationship(character.id, otherChar.id)}
                        className="text-sm text-red-500 hover:text-red-600"
                      >
                        Remove Relationship
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
};

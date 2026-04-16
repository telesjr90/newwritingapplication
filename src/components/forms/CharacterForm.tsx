import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import useCharacterStore from '@/components/forms/store/characterStore';
import { Character, Relationship } from '@/components/forms/types/character';
import { AnalysisProgress } from '@/components/forms/analysis/AnalysisProgress';
import { RelationshipSuggestions } from '@/components/forms/analysis/RelationshipSuggestions';
import { TraitSuggestions } from '@/components/forms/analysis/TraitSuggestions';
import { RelationshipInput } from '@/components/forms/RelationshipInput';
import { TraitInput } from '@/components/forms/TraitInput';

interface CharacterFormProps {
  character?: Partial<Character>;
  onSubmit: (character: Character) => void;
  onCancel: () => void;
}

export const CharacterForm: React.FC<CharacterFormProps> = ({
  character,
  onSubmit,
  onCancel,
}) => {
  const { characters, analyzing, analyzeCharacter } = useCharacterStore();
  const [formData, setFormData] = React.useState<Partial<Character>>(
    character || {
      id: uuidv4(),
      name: '',
      role: 'supporting',
      traits: [],
      relationships: [],
      arc: {
        startingPoint: '',
        midPoint: '',
        endPoint: '',
      },
    }
  );
  const [suggestedTraits, setSuggestedTraits] = useState<string[]>([]);
  const [suggestedRelationships, setSuggestedRelationships] = useState<
    Relationship[]
  >([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValidCharacter(formData)) {
      onSubmit(formData as Character);
    }
  };

  const isValidCharacter = (data: Partial<Character>): data is Character => {
    return !!(
      data.id &&
      data.name &&
      data.role &&
      Array.isArray(data.traits) &&
      Array.isArray(data.relationships) &&
      data.arc?.startingPoint &&
      data.arc?.midPoint &&
      data.arc?.endPoint
    );
  };

  const handleAnalyze = async () => {
    if (!formData.name) {return;}

    const result = await analyzeCharacter(formData.name, ''); // TODO: Add context
    if (result) {
      setSuggestedTraits(result.suggestedTraits);
      setSuggestedRelationships(result.suggestedRelationships);
    }
  };

  const characterNames = characters.reduce(
    (acc, char) => ({ ...acc, [char.id]: char.name }),
    {} as Record<string, string>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6">
      <div>
        <label className="block text-sm font-medium text-gray-700">Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Role</label>
        <select
          value={formData.role}
          onChange={e =>
            setFormData({
              ...formData,
              role: e.target.value as Character['role'],
            })
          }
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="protagonist">Protagonist</option>
          <option value="antagonist">Antagonist</option>
          <option value="supporting">Supporting</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Traits
        </label>
        <div className="mt-2">
          <TraitInput
            traits={formData.traits || []}
            onChange={traits => setFormData({ ...formData, traits })}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Character Arc
        </label>
        <div className="space-y-4 mt-2">
          <input
            type="text"
            placeholder="Starting Point"
            value={formData.arc?.startingPoint}
            onChange={e =>
              setFormData({
                ...formData,
                arc: { ...formData.arc!, startingPoint: e.target.value },
              })
            }
            className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Mid Point"
            value={formData.arc?.midPoint}
            onChange={e =>
              setFormData({
                ...formData,
                arc: { ...formData.arc!, midPoint: e.target.value },
              })
            }
            className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="End Point"
            value={formData.arc?.endPoint}
            onChange={e =>
              setFormData({
                ...formData,
                arc: { ...formData.arc!, endPoint: e.target.value },
              })
            }
            className="block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Relationships
        </label>
        <div className="mt-2">
          <RelationshipInput
            relationships={formData.relationships || []}
            characters={characters}
            currentCharacterId={formData.id}
            onChange={relationships =>
              setFormData({ ...formData, relationships })
            }
          />
        </div>
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={analyzing || !formData.name}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-300"
        >
          Analyze Character
        </button>
      </div>

      <AnalysisProgress />

      {suggestedTraits.length > 0 && (
        <TraitSuggestions
          traits={suggestedTraits}
          onAccept={trait => {
            setFormData({
              ...formData,
              traits: [...(formData.traits || []), trait],
            });
            setSuggestedTraits(traits => traits.filter(t => t !== trait));
          }}
          onReject={trait => {
            setSuggestedTraits(traits => traits.filter(t => t !== trait));
          }}
        />
      )}

      {suggestedRelationships.length > 0 && (
        <RelationshipSuggestions
          relationships={suggestedRelationships}
          characterNames={characterNames}
          onAccept={rel => {
            setFormData({
              ...formData,
              relationships: [...(formData.relationships || []), rel],
            });
            setSuggestedRelationships(rels =>
              rels.filter(r => r.targetCharacterId !== rel.targetCharacterId)
            );
          }}
          onReject={rel => {
            setSuggestedRelationships(rels =>
              rels.filter(r => r.targetCharacterId !== rel.targetCharacterId)
            );
          }}
        />
      )}

      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          {character ? 'Update' : 'Create'} Character
        </button>
      </div>
    </form>
  );
};

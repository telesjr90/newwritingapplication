import { Plus, Search } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useCharacters } from '@/features/characters/hooks/useCharacters';
import { selectCharacterFilters, selectFilteredCharacters } from '@/features/characters/store/charactersSelectors';
import { updateFilters } from '@/features/characters/store/charactersSlice';
import { Character } from '@/features/characters/types';

interface CharacterListItemProps {
  character: Character;
  isSelected: boolean;
  onClick: () => void;
}

const CharacterListItem: React.FC<CharacterListItemProps> = ({ character, isSelected, onClick }) => (
  <div
    className={`p-3 cursor-pointer hover:bg-gray-100 ${isSelected ? 'bg-blue-50' : ''}`}
    onClick={onClick}
  >
    <div className="font-medium">{character.name}</div>
    <div className="text-sm text-gray-600">{character.role}</div>
  </div>
);

export const CharacterList: React.FC = () => {
  const dispatch = useDispatch();
  const { createCharacter, selectCharacter } = useCharacters();
  const filters = useSelector(selectCharacterFilters);
  const characters = useSelector(selectFilteredCharacters);
  const [isCreating, setIsCreating] = useState(false);

  const handleSearch = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(updateFilters({ searchQuery: event.target.value }));
  }, [dispatch]);

  const handleAddCharacter = useCallback(() => {
    setIsCreating(true);
    const newCharacter = createCharacter({
      name: 'New Character',
      description: '',
      role: 'supporting',
      arc: [],
      relationships: [],
      traits: [],
      goals: [],
      background: '',
      conflicts: [],
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    selectCharacter(newCharacter.id);
    setIsCreating(false);
  }, [createCharacter, selectCharacter]);

  return (
    <div className="character-list flex flex-col h-full" data-testid="character-list">
      <div className="flex items-center gap-2 p-4 border-b">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search characters..."
            value={filters.searchQuery}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 border rounded-lg"
            data-testid="character-search"
          />
        </div>
        <button
          onClick={handleAddCharacter}
          disabled={isCreating}
          className="p-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50"
          data-testid="add-character-button"
          aria-label="Add new character"
        >
          <Plus size={20} />
        </button>
      </div>
      <div className="flex-1 overflow-auto">
        {characters.length === 0 ? (
          <div className="p-4 text-center text-gray-500" data-testid="no-characters">
            No characters found
          </div>
        ) : (
          <div className="divide-y">
            {characters.map(character => (
              <CharacterListItem
                key={character.id}
                character={character}
                isSelected={false} // TODO: Get from selector
                onClick={() => selectCharacter(character.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

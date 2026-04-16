import { CharacterPresenter } from '@/features/characters/components/Character/Character.presenter';
import { CharacterList } from '@/features/characters/components/CharacterList';
import * as React from 'react';
import styles from './CharactersPage.module.scss';

interface Character {
  id: string;
  name: string;
  role: string;
  description: string;
  traits: string[];
  relationships: Array<{
    character: string;
    type: string;
  }>;
  arc: {
    status: 'not-started' | 'in-progress' | 'complete';
    currentPhase: string;
  };
  background: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export const CharactersPage: React.FC = () => {
  const [characters, setCharacters] = React.useState<Character[]>([
    {
      id: '1',
      name: 'John Smith',
      role: 'Protagonist',
      description: 'A determined detective with a troubled past.',
      traits: ['Intelligent', 'Persistent', 'Cynical'],
      relationships: [
        { character: 'Sarah Johnson', type: 'Partner' },
        { character: 'Viktor Petrov', type: 'Nemesis' },
      ],
      arc: {
        status: 'in-progress',
        currentPhase: 'Crisis',
      },
      background: 'Former military, now a detective in the city police force.',
      notes: 'Struggles with PTSD from his military service.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      role: 'Deuteragonist',
      description: 'A brilliant forensic analyst with unconventional methods.',
      traits: ['Analytical', 'Eccentric', 'Loyal'],
      relationships: [
        { character: 'John Smith', type: 'Partner' },
        { character: 'Viktor Petrov', type: 'Rival' },
      ],
      arc: {
        status: 'in-progress',
        currentPhase: 'Development',
      },
      background: 'Child prodigy who graduated early from forensics school.',
      notes: 'Has a unique perspective on crime scenes that others often miss.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);

  const [selectedCharacterId, setSelectedCharacterId] = React.useState<string | null>(null);
  const selectedCharacter = characters.find(c => c.id === selectedCharacterId);

  const handleCharacterSelect = (id: string) => {
    setSelectedCharacterId(id);
  };

  const handleCharacterSave = (characterId: string, updates: Partial<Character>) => {
    setCharacters(prev =>
      prev.map(char =>
        char.id === characterId
          ? { ...char, ...updates, updatedAt: new Date().toISOString() }
          : char
      )
    );
  };

  const handleCharacterDelete = (characterId: string) => {
    setCharacters(prev => prev.filter(char => char.id !== characterId));
    setSelectedCharacterId(null);
  };

  const handleAddCharacter = () => {
    const newCharacter: Character = {
      id: Date.now().toString(),
      name: 'New Character',
      role: 'supporting',
      description: '',
      traits: [],
      relationships: [],
      arc: {
        status: 'not-started',
        currentPhase: 'Introduction',
      },
      background: '',
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setCharacters(prev => [...prev, newCharacter]);
    setSelectedCharacterId(newCharacter.id);
  };

  return (
    <div className={styles.charactersPage}>
      <div className={styles.editorToolbar}>
        <button className={styles.toolbarButton} onClick={handleAddCharacter}>
          Add Character
        </button>
        <button className={styles.toolbarButton}>Import</button>
        <button className={styles.toolbarButton}>Export</button>
        <button className={styles.toolbarButton}>Settings</button>
      </div>
      <div className={styles.charactersContent}>
        <div className={styles.charactersSidebar}>
          <CharacterList
            characters={characters}
            selectedId={selectedCharacterId}
            onSelect={handleCharacterSelect}
          />
        </div>
        <div className={styles.characterMain}>
          {selectedCharacter ? (
            <CharacterPresenter
              character={selectedCharacter}
              relationships={selectedCharacter.relationships}
              arcs={[]}
              isLoading={false}
              error={null}
              onSave={updates => handleCharacterSave(selectedCharacter.id, updates)}
              onDelete={() => handleCharacterDelete(selectedCharacter.id)}
              onAddRelationship={() => {}}
              onUpdateRelationship={() => {}}
              onRemoveRelationship={() => {}}
              onAddArc={() => {}}
              onUpdateArc={() => {}}
              onRemoveArc={() => {}}
            />
          ) : (
            <div className={styles.noSelection}>
              <h2>No Character Selected</h2>
              <p>Select a character from the list or create a new one to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { createContext, useContext, useCallback, useReducer, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useMonitoring } from '../../providers/MonitoringProvider';
import { logger } from '../../logging/config';

// Types
interface Character {
  id: string;
  name: string;
  attributes: Record<string, any>;
  relationships: Relationship[];
  arcs: StoryArc[];
  version: number;
  lastModified: number;
}

interface Relationship {
  targetId: string;
  type: string;
  strength: number;
  dynamics: string[];
}

interface StoryArc {
  id: string;
  name: string;
  goals: string[];
  conflicts: string[];
  resolution: string;
}

interface CharacterEvent {
  id: string;
  type: CharacterEventType;
  payload: any;
  timestamp: number;
  version: number;
}

type CharacterEventType =
  | 'CHARACTER_CREATED'
  | 'CHARACTER_UPDATED'
  | 'RELATIONSHIP_ADDED'
  | 'RELATIONSHIP_UPDATED'
  | 'ARC_ADDED'
  | 'ARC_UPDATED'
  | 'CHARACTER_DELETED';

interface CharacterState {
  characters: Map<string, Character>;
  selectedCharacterId: string | null;
  events: CharacterEvent[];
  isProcessing: boolean;
  error: Error | null;
}

interface CharacterContextType {
  // Commands
  createCharacter: (data: Partial<Character>) => Promise<string>;
  updateCharacter: (id: string, data: Partial<Character>) => Promise<void>;
  addRelationship: (characterId: string, relationship: Relationship) => Promise<void>;
  updateRelationship: (characterId: string, targetId: string, updates: Partial<Relationship>) => Promise<void>;
  addStoryArc: (characterId: string, arc: StoryArc) => Promise<void>;
  updateStoryArc: (characterId: string, arcId: string, updates: Partial<StoryArc>) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;
  selectCharacter: (id: string | null) => void;
  
  // Queries
  getCharacter: (id: string) => Character | null;
  getSelectedCharacter: () => Character | null;
  getCharacterRelationships: (id: string) => Relationship[];
  getCharacterArcs: (id: string) => StoryArc[];
  getAllCharacters: () => Character[];
  getCharacterHistory: (id: string) => CharacterEvent[];
  
  // State
  isProcessing: boolean;
  error: Error | null;
}

// Context
const CharacterContext = createContext<CharacterContextType | null>(null);

// Initial state
const initialState: CharacterState = {
  characters: new Map(),
  selectedCharacterId: null,
  events: [],
  isProcessing: false,
  error: null,
};

// Reducer
function characterReducer(state: CharacterState, event: CharacterEvent): CharacterState {
  const { type, payload, version } = event;

  switch (type) {
    case 'CHARACTER_CREATED': {
      const character: Character = {
        ...payload,
        version,
        lastModified: event.timestamp,
        relationships: [],
        arcs: [],
      };
      const newCharacters = new Map(state.characters);
      newCharacters.set(character.id, character);
      return {
        ...state,
        characters: newCharacters,
        events: [...state.events, event],
      };
    }

    case 'CHARACTER_UPDATED': {
      const { id, updates } = payload;
      const character = state.characters.get(id);
      if (!character) return state;

      const updatedCharacter = {
        ...character,
        ...updates,
        version,
        lastModified: event.timestamp,
      };
      const newCharacters = new Map(state.characters);
      newCharacters.set(id, updatedCharacter);
      return {
        ...state,
        characters: newCharacters,
        events: [...state.events, event],
      };
    }

    case 'RELATIONSHIP_ADDED': {
      const { characterId, relationship } = payload;
      const character = state.characters.get(characterId);
      if (!character) return state;

      const updatedCharacter = {
        ...character,
        relationships: [...character.relationships, relationship],
        version,
        lastModified: event.timestamp,
      };
      const newCharacters = new Map(state.characters);
      newCharacters.set(characterId, updatedCharacter);
      return {
        ...state,
        characters: newCharacters,
        events: [...state.events, event],
      };
    }

    case 'RELATIONSHIP_UPDATED': {
      const { characterId, targetId, updates } = payload;
      const character = state.characters.get(characterId);
      if (!character) return state;

      const updatedRelationships = character.relationships.map(rel =>
        rel.targetId === targetId ? { ...rel, ...updates } : rel
      );
      const updatedCharacter = {
        ...character,
        relationships: updatedRelationships,
        version,
        lastModified: event.timestamp,
      };
      const newCharacters = new Map(state.characters);
      newCharacters.set(characterId, updatedCharacter);
      return {
        ...state,
        characters: newCharacters,
        events: [...state.events, event],
      };
    }

    case 'ARC_ADDED': {
      const { characterId, arc } = payload;
      const character = state.characters.get(characterId);
      if (!character) return state;

      const updatedCharacter = {
        ...character,
        arcs: [...character.arcs, arc],
        version,
        lastModified: event.timestamp,
      };
      const newCharacters = new Map(state.characters);
      newCharacters.set(characterId, updatedCharacter);
      return {
        ...state,
        characters: newCharacters,
        events: [...state.events, event],
      };
    }

    case 'ARC_UPDATED': {
      const { characterId, arcId, updates } = payload;
      const character = state.characters.get(characterId);
      if (!character) return state;

      const updatedArcs = character.arcs.map(arc =>
        arc.id === arcId ? { ...arc, ...updates } : arc
      );
      const updatedCharacter = {
        ...character,
        arcs: updatedArcs,
        version,
        lastModified: event.timestamp,
      };
      const newCharacters = new Map(state.characters);
      newCharacters.set(characterId, updatedCharacter);
      return {
        ...state,
        characters: newCharacters,
        events: [...state.events, event],
      };
    }

    case 'CHARACTER_DELETED': {
      const { id } = payload;
      const newCharacters = new Map(state.characters);
      newCharacters.delete(id);
      return {
        ...state,
        characters: newCharacters,
        selectedCharacterId: state.selectedCharacterId === id ? null : state.selectedCharacterId,
        events: [...state.events, event],
      };
    }

    default:
      return state;
  }
}

// Provider
export const CharacterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(characterReducer, initialState);
  const { trackEvent, trackError, startOperation, endOperation } = useMonitoring();
  const versionRef = useRef(0);

  // Helper to create and dispatch events
  const dispatchEvent = useCallback(async (type: CharacterEventType, payload: any) => {
    const event: CharacterEvent = {
      id: uuidv4(),
      type,
      payload,
      timestamp: Date.now(),
      version: ++versionRef.current,
    };

    try {
      dispatch(event);
      trackEvent('character_event_dispatched', { type, id: event.id });
      return event;
    } catch (error) {
      trackError(error as Error, { context: 'character_event_dispatch', event });
      throw error;
    }
  }, [trackEvent, trackError]);

  // Commands
  const createCharacter = useCallback(async (data: Partial<Character>) => {
    const operationId = startOperation('create_character');
    try {
      const characterId = uuidv4();
      await dispatchEvent('CHARACTER_CREATED', {
        ...data,
        id: characterId,
      });
      return characterId;
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const updateCharacter = useCallback(async (id: string, updates: Partial<Character>) => {
    const operationId = startOperation('update_character');
    try {
      await dispatchEvent('CHARACTER_UPDATED', { id, updates });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const addRelationship = useCallback(async (characterId: string, relationship: Relationship) => {
    const operationId = startOperation('add_relationship');
    try {
      await dispatchEvent('RELATIONSHIP_ADDED', { characterId, relationship });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const updateRelationship = useCallback(async (
    characterId: string,
    targetId: string,
    updates: Partial<Relationship>
  ) => {
    const operationId = startOperation('update_relationship');
    try {
      await dispatchEvent('RELATIONSHIP_UPDATED', { characterId, targetId, updates });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const addStoryArc = useCallback(async (characterId: string, arc: StoryArc) => {
    const operationId = startOperation('add_story_arc');
    try {
      await dispatchEvent('ARC_ADDED', { characterId, arc: { ...arc, id: uuidv4() } });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const updateStoryArc = useCallback(async (
    characterId: string,
    arcId: string,
    updates: Partial<StoryArc>
  ) => {
    const operationId = startOperation('update_story_arc');
    try {
      await dispatchEvent('ARC_UPDATED', { characterId, arcId, updates });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const deleteCharacter = useCallback(async (id: string) => {
    const operationId = startOperation('delete_character');
    try {
      await dispatchEvent('CHARACTER_DELETED', { id });
    } finally {
      endOperation(operationId);
    }
  }, [dispatchEvent, startOperation, endOperation]);

  const selectCharacter = useCallback((id: string | null) => {
    const operationId = startOperation('select_character');
    try {
      if (id && !state.characters.has(id)) {
        throw new Error(`Character with id ${id} not found`);
      }
      state.selectedCharacterId = id;
      trackEvent('character_selected', { id });
    } catch (error) {
      trackError(error as Error, { context: 'select_character', id });
      throw error;
    } finally {
      endOperation(operationId);
    }
  }, [state, trackEvent, trackError, startOperation, endOperation]);

  // Queries
  const getCharacter = useCallback((id: string): Character | null => {
    return state.characters.get(id) || null;
  }, [state.characters]);

  const getSelectedCharacter = useCallback((): Character | null => {
    return state.selectedCharacterId ? state.characters.get(state.selectedCharacterId) || null : null;
  }, [state.selectedCharacterId, state.characters]);

  const getCharacterRelationships = useCallback((id: string): Relationship[] => {
    return state.characters.get(id)?.relationships || [];
  }, [state.characters]);

  const getCharacterArcs = useCallback((id: string): StoryArc[] => {
    return state.characters.get(id)?.arcs || [];
  }, [state.characters]);

  const getAllCharacters = useCallback((): Character[] => {
    return Array.from(state.characters.values());
  }, [state.characters]);

  const getCharacterHistory = useCallback((id: string): CharacterEvent[] => {
    return state.events.filter(event => 
      event.payload.id === id || 
      event.payload.characterId === id
    );
  }, [state.events]);

  const value = React.useMemo(() => ({
    // Commands
    createCharacter,
    updateCharacter,
    addRelationship,
    updateRelationship,
    addStoryArc,
    updateStoryArc,
    deleteCharacter,
    selectCharacter,
    
    // Queries
    getCharacter,
    getSelectedCharacter,
    getCharacterRelationships,
    getCharacterArcs,
    getAllCharacters,
    getCharacterHistory,
    
    // State
    isProcessing: state.isProcessing,
    error: state.error,
  }), [
    createCharacter,
    updateCharacter,
    addRelationship,
    updateRelationship,
    addStoryArc,
    updateStoryArc,
    deleteCharacter,
    selectCharacter,
    getCharacter,
    getSelectedCharacter,
    getCharacterRelationships,
    getCharacterArcs,
    getAllCharacters,
    getCharacterHistory,
    state.isProcessing,
    state.error,
  ]);

  return (
    <CharacterContext.Provider value={value}>
      {children}
    </CharacterContext.Provider>
  );
};

// Hook
export const useCharacter = () => {
  const context = useContext(CharacterContext);
  if (!context) {
    throw new Error('useCharacter must be used within a CharacterProvider');
  }
  return context;
};

// HOC
export const withCharacter = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) => {
  return function WithCharacterWrapper(props: P) {
    const character = useCharacter();
    return <WrappedComponent {...props} character={character} />;
  };
}; 
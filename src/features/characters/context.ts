'use strict';
import type { Character } from '@/types';
import React, { createContext, useContext, useReducer } from 'react';

interface CharacterState {
  characters: Character[];
  selectedCharacter: Character | null;
  loading: boolean;
  error: string | null;
}

type CharacterAction =
  | { type: 'SET_CHARACTERS'; payload: Character[] }
  | { type: 'ADD_CHARACTER'; payload: Character }
  | { type: 'UPDATE_CHARACTER'; payload: Character }
  | { type: 'DELETE_CHARACTER'; payload: string }
  | { type: 'SELECT_CHARACTER'; payload: Character | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: CharacterState = {
  characters: [],
  selectedCharacter: null,
  loading: false,
  error: null,
};

function characterReducer(state: CharacterState, action: CharacterAction): CharacterState {
  switch (action.type) {
    case 'SET_CHARACTERS':
      return { ...state, characters: action.payload };
    case 'ADD_CHARACTER':
      return { ...state, characters: [...state.characters, action.payload] };
    case 'UPDATE_CHARACTER':
      return {
        ...state,
        characters: state.characters.map(char =>
          char.id === action.payload.id ? action.payload : char
        ),
      };
    case 'DELETE_CHARACTER':
      return {
        ...state,
        characters: state.characters.filter(char => char.id !== action.payload),
      };
    case 'SELECT_CHARACTER':
      return { ...state, selectedCharacter: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

type CharacterContextType = {
  state: CharacterState;
  dispatch: React.Dispatch<CharacterAction>;
};

const CharacterContext = createContext<CharacterContextType | null>(null);

export const useCharacterContext = (): CharacterContextType => {
  const context = useContext(CharacterContext);
  if (!context) {
    throw new Error('useCharacterContext must be used within a CharacterProvider');
  }
  return context;
};

interface CharacterProviderProps {
  children: React.ReactNode;
}

export const CharacterProvider = ({ children }: CharacterProviderProps): JSX.Element => {
  const [state, dispatch] = useReducer(characterReducer, initialState);
  return React.createElement(CharacterContext.Provider, { value: { state, dispatch } }, children);
};

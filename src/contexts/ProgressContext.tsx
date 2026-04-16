import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import type { ProgressContextType, ProgressState, ProgressItem, ProgressFilter, ProgressSort } from '../types/progress';

const initialState: ProgressState = {
  items: [],
  filters: {},
  sort: {
    field: 'createdAt',
    direction: 'desc'
  }
};

type ProgressAction =
  | { type: 'ADD_ITEM'; payload: ProgressItem }
  | { type: 'UPDATE_ITEM'; payload: { id: string; updates: Partial<ProgressItem> } }
  | { type: 'DELETE_ITEM'; payload: string }
  | { type: 'SET_FILTERS'; payload: ProgressFilter }
  | { type: 'SET_SORT'; payload: ProgressSort }
  | { type: 'SELECT_ITEM'; payload: string };

function progressReducer(state: ProgressState, action: ProgressAction): ProgressState {
  switch (action.type) {
    case 'ADD_ITEM':
      return {
        ...state,
        items: [...state.items, action.payload]
      };
    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, ...action.payload.updates, updatedAt: new Date() }
            : item
        )
      };
    case 'DELETE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload)
      };
    case 'SET_FILTERS':
      return {
        ...state,
        filters: action.payload
      };
    case 'SET_SORT':
      return {
        ...state,
        sort: action.payload
      };
    case 'SELECT_ITEM':
      return {
        ...state,
        selectedItem: action.payload
      };
    default:
      return state;
  }
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(progressReducer, initialState);

  const actions = {
    addItem: (item: Omit<ProgressItem, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date();
      const newItem: ProgressItem = {
        ...item,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now
      };
      dispatch({ type: 'ADD_ITEM', payload: newItem });
    },
    updateItem: (id: string, updates: Partial<ProgressItem>) => {
      dispatch({ type: 'UPDATE_ITEM', payload: { id, updates } });
    },
    deleteItem: (id: string) => {
      dispatch({ type: 'DELETE_ITEM', payload: id });
    },
    setFilters: (filters: ProgressFilter) => {
      dispatch({ type: 'SET_FILTERS', payload: filters });
    },
    setSort: (sort: ProgressSort) => {
      dispatch({ type: 'SET_SORT', payload: sort });
    },
    selectItem: (id: string) => {
      dispatch({ type: 'SELECT_ITEM', payload: id });
    }
  };

  return (
    <ProgressContext.Provider value={{ state, actions }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (context === undefined) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
} 
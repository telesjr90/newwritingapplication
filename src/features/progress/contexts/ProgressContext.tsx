import React, { createContext, useCallback, useReducer } from 'react';
import { ProgressTracker } from '@/features/progress/contexts/services/ProgressTracker';
import {
  ProgressContextType,
  ProgressFilter,
  ProgressItem,
  ProgressSort,
  ProgressState,
} from '@/features/progress/contexts/types';

const initialState: ProgressState = {
  items: [],
  filters: {},
  sort: {
    field: 'updatedAt',
    direction: 'desc',
  },
};

type ProgressAction =
  | { type: 'ADD_ITEM'; payload: ProgressItem }
  | {
      type: 'UPDATE_ITEM';
      payload: { id: string; updates: Partial<ProgressItem> };
    }
  | { type: 'DELETE_ITEM'; payload: string }
  | { type: 'SET_FILTERS'; payload: ProgressFilter }
  | { type: 'SET_SORT'; payload: ProgressSort }
  | { type: 'SELECT_ITEM'; payload: string };

function progressReducer(
  state: ProgressState,
  action: ProgressAction
): ProgressState {
  switch (action.type) {
    case 'ADD_ITEM':
      return {
        ...state,
        items: [...state.items, action.payload],
      };

    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, ...action.payload.updates }
            : item
        ),
      };

    case 'DELETE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
        selectedItem:
          state.selectedItem === action.payload
            ? undefined
            : state.selectedItem,
      };

    case 'SET_FILTERS':
      return {
        ...state,
        filters: action.payload,
      };

    case 'SET_SORT':
      return {
        ...state,
        sort: action.payload,
      };

    case 'SELECT_ITEM':
      return {
        ...state,
        selectedItem: action.payload,
      };

    default:
      return state;
  }
}

export const ProgressContext = createContext<ProgressContextType | undefined>(
  undefined
);

interface ProgressProviderProps {
  children: React.ReactNode;
}

export function ProgressProvider({ children }: ProgressProviderProps) {
  const [state, dispatch] = useReducer(progressReducer, initialState);
  const progressTracker = new ProgressTracker();

  const addItem = useCallback(
    (item: Omit<ProgressItem, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newItem: ProgressItem = {
        ...item,
        id: crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      dispatch({ type: 'ADD_ITEM', payload: newItem });
    },
    []
  );

  const updateItem = useCallback(
    (id: string, updates: Partial<ProgressItem>) => {
      dispatch({ type: 'UPDATE_ITEM', payload: { id, updates } });
    },
    []
  );

  const deleteItem = useCallback((id: string) => {
    dispatch({ type: 'DELETE_ITEM', payload: id });
  }, []);

  const setFilters = useCallback((filters: ProgressFilter) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  }, []);

  const setSort = useCallback((sort: ProgressSort) => {
    dispatch({ type: 'SET_SORT', payload: sort });
  }, []);

  const selectItem = useCallback((id: string) => {
    dispatch({ type: 'SELECT_ITEM', payload: id });
  }, []);

  const value = {
    state,
    actions: {
      addItem,
      updateItem,
      deleteItem,
      setFilters,
      setSort,
      selectItem,
    },
    progressTracker,
  };

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

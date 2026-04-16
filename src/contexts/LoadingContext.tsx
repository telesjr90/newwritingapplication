import React, {
  createContext,
  useCallback,
  useContext,
  useReducer,
} from 'react';

interface LoadingState {
  [key: string]: boolean;
}

type LoadingAction =
  | { type: 'START_LOADING'; id: string }
  | { type: 'STOP_LOADING'; id: string };

interface LoadingContextType {
  isLoading: (id: string) => boolean;
  startLoading: (id: string) => void;
  stopLoading: (id: string) => void;
}

const LoadingContext = createContext<LoadingContextType | null>(null);

function loadingReducer(
  state: LoadingState,
  action: LoadingAction
): LoadingState {
  switch (action.type) {
    case 'START_LOADING':
      return { ...state, [action.id]: true };
    case 'STOP_LOADING':
      return { ...state, [action.id]: false };
    default:
      return state;
  }
}

export const LoadingProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(loadingReducer, {});

  const startLoading = useCallback((id: string) => {
    dispatch({ type: 'START_LOADING', id });
  }, []);

  const stopLoading = useCallback((id: string) => {
    dispatch({ type: 'STOP_LOADING', id });
  }, []);

  const isLoading = useCallback(
    (id: string) => {
      return !!state[id];
    },
    [state]
  );

  return (
    <LoadingContext.Provider value={{ isLoading, startLoading, stopLoading }}>
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
};

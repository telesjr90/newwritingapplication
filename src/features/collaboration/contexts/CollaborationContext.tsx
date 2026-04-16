import React, { createContext, useContext, useReducer } from 'react';
import { useAuth } from '@/features/collaboration/contexts/auth/contexts/AuthContext';
import { useWebSocket } from '@/features/collaboration/contexts/hooks/useWebSocket';
import { CollaborationState, Comment } from '@/features/collaboration/contexts/types';

const initialState: CollaborationState = {
  users: [],
  activeUsers: new Set(),
  comments: {},
  versions: {},
  currentVersion: null,
  pendingChanges: false,
};

type CollaborationAction =
  | { type: 'USER_JOINED'; payload: { id: string; name: string } }
  | { type: 'USER_LEFT'; payload: string }
  | { type: 'USER_STATUS_CHANGED'; payload: { userId: string; status: string } }
  | { type: 'ADD_COMMENT'; payload: Comment }
  | { type: 'UPDATE_VERSION'; payload: { version: string; changes: any[] } }
  | { type: 'SET_PENDING_CHANGES'; payload: boolean };

function collaborationReducer(
  state: CollaborationState,
  action: CollaborationAction
): CollaborationState {
  switch (action.type) {
    case 'USER_JOINED':
      return {
        ...state,
        users: [...state.users, action.payload],
        activeUsers: new Set([...state.activeUsers, action.payload.id]),
      };

    case 'USER_LEFT':
      return {
        ...state,
        activeUsers: new Set(
          Array.from(state.activeUsers).filter(id => id !== action.payload)
        ),
      };

    case 'USER_STATUS_CHANGED':
      return {
        ...state,
        users: state.users.map(user =>
          user.id === action.payload.userId
            ? { ...user, status: action.payload.status }
            : user
        ),
      };

    case 'ADD_COMMENT':
      const analysisId = action.payload.analysisId || 'default';
      return {
        ...state,
        comments: {
          ...state.comments,
          [analysisId]: [...(state.comments[analysisId] || []), action.payload],
        },
      };

    case 'UPDATE_VERSION':
      return {
        ...state,
        currentVersion: action.payload.version,
        versions: {
          ...state.versions,
          [action.payload.version]: action.payload.changes,
        },
      };

    case 'SET_PENDING_CHANGES':
      return {
        ...state,
        pendingChanges: action.payload,
      };

    default:
      return state;
  }
}

interface CollaborationContextType {
  state: CollaborationState;
  addComment: (comment: Comment) => void;
  updateVersion: (version: string, changes: any[]) => void;
  setPendingChanges: (pending: boolean) => void;
}

const CollaborationContext = createContext<
  CollaborationContextType | undefined
>(undefined);

interface CollaborationProviderProps {
  children: React.ReactNode;
}

export function CollaborationProvider({
  children,
}: CollaborationProviderProps) {
  const [state, dispatch] = useReducer(collaborationReducer, initialState);
  const { user } = useAuth();
  const { sendMessage, lastMessage } = useWebSocket();

  React.useEffect(() => {
    if (lastMessage) {
      const data = JSON.parse(lastMessage);
      dispatch(data);
    }
  }, [lastMessage]);

  const value = {
    state,
    addComment: (comment: Comment) => {
      const fullComment = {
        ...comment,
        id: crypto.randomUUID(),
        timestamp: new Date(),
        userId: user.id,
      };
      dispatch({ type: 'ADD_COMMENT', payload: fullComment });
      sendMessage({
        type: 'ADD_COMMENT',
        payload: fullComment,
      });
    },
    updateVersion: (version: string, changes: any[]) => {
      dispatch({
        type: 'UPDATE_VERSION',
        payload: { version, changes },
      });
      sendMessage({
        type: 'UPDATE_VERSION',
        payload: { version, changes },
      });
    },
    setPendingChanges: (pending: boolean) => {
      dispatch({ type: 'SET_PENDING_CHANGES', payload: pending });
    },
  };

  return (
    <CollaborationContext.Provider value={value}>
      {children}
    </CollaborationContext.Provider>
  );
}

export function useCollaboration() {
  const context = useContext(CollaborationContext);
  if (context === undefined) {
    throw new Error(
      'useCollaboration must be used within a CollaborationProvider'
    );
  }
  return context;
}

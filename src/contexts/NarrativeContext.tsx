import React, { createContext, useContext, useReducer, ReactNode } from 'react';

interface NarrativeState {
    characters: CharacterNode[];
    plotPoints: PlotPoint[];
    currentScene: string | null;
    isLoading: boolean;
    error: string | null;
}

interface PlotPoint {
    id: string;
    title: string;
    description: string;
    sequence: number;
}

type NarrativeAction = 
    | { type: 'ADD_CHARACTER'; payload: CharacterNode }
    | { type: 'UPDATE_CHARACTER'; payload: CharacterNode }
    | { type: 'ADD_PLOT_POINT'; payload: PlotPoint }
    | { type: 'SET_CURRENT_SCENE'; payload: string }
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_ERROR'; payload: string | null };

const initialState: NarrativeState = {
    characters: [],
    plotPoints: [],
    currentScene: null,
    isLoading: false,
    error: null
};

function narrativeReducer(state: NarrativeState, action: NarrativeAction): NarrativeState {
    switch (action.type) {
        case 'ADD_CHARACTER':
            return {
                ...state,
                characters: [...state.characters, action.payload]
            };
        case 'UPDATE_CHARACTER':
            return {
                ...state,
                characters: state.characters.map(char => 
                    char.id === action.payload.id ? action.payload : char
                )
            };
        case 'ADD_PLOT_POINT':
            return {
                ...state,
                plotPoints: [...state.plotPoints, action.payload]
            };
        case 'SET_CURRENT_SCENE':
            return {
                ...state,
                currentScene: action.payload
            };
        case 'SET_LOADING':
            return {
                ...state,
                isLoading: action.payload
            };
        case 'SET_ERROR':
            return {
                ...state,
                error: action.payload
            };
        default:
            return state;
    }
}

const NarrativeContext = createContext<{
    state: NarrativeState;
    dispatch: React.Dispatch<NarrativeAction>;
} | undefined>(undefined);

export function NarrativeProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(narrativeReducer, initialState);

    return (
        <NarrativeContext.Provider value={{ state, dispatch }}>
            {children}
        </NarrativeContext.Provider>
    );
}

export function useNarrative() {
    const context = useContext(NarrativeContext);
    if (context === undefined) {
        throw new Error('useNarrative must be used within a NarrativeProvider');
    }
    return context;
} 
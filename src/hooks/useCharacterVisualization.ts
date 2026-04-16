import { useState, useCallback } from 'react';
import type { Character } from '@/hooks/types';

interface CharacterVisualizationState {
    selectedCharacter: Character | null;
    selectedRelationship: {
        source: Character;
        target: Character;
    } | null;
}

export const useCharacterVisualization = () => {
    const [state, setState] = useState<CharacterVisualizationState>({
        selectedCharacter: null,
        selectedRelationship: null
    });

    const selectCharacter = useCallback((character: Character | null) => {
        setState((prev: CharacterVisualizationState) => ({
            ...prev,
            selectedCharacter: character,
            selectedRelationship: null
        }));
    }, []);

    const selectRelationship = useCallback((source: Character, target: Character) => {
        setState((prev: CharacterVisualizationState) => ({
            ...prev,
            selectedCharacter: null,
            selectedRelationship: { source, target }
        }));
    }, []);

    const clearSelection = useCallback(() => {
        setState({
            selectedCharacter: null,
            selectedRelationship: null
        });
    }, []);

    return {
        ...state,
        selectCharacter,
        selectRelationship,
        clearSelection
    };
}; 

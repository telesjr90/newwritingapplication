import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CharacterDetector } from '@/hooks/services/CharacterDetector';
import { 
    setCharacters, 
    setCharacterRelationships, 
    setCharacterDetectionStatus,
    setCharacterDetectionError 
} from '@/hooks/store/analysis/slice';
import type { RootState } from '@/hooks/store';
import type { CharacterDetectorOptions } from '@/hooks/types/analysis';

const characterDetector = new CharacterDetector();

export const useCharacterDetection = () => {
    const dispatch = useDispatch();
    
    const characters = useSelector((state: RootState) => state.analysis.characters);
    const relationships = useSelector((state: RootState) => state.analysis.characterRelationships);
    const status = useSelector((state: RootState) => state.analysis.characterDetectionStatus);
    const error = useSelector((state: RootState) => state.analysis.characterDetectionError);

    const detectCharacters = useCallback(async (
        text: string,
        options?: CharacterDetectorOptions
    ) => {
        try {
            dispatch(setCharacterDetectionStatus('loading'));
            
            const result = await characterDetector.detectCharacters(text, options);
            
            dispatch(setCharacters(result.characters));
            dispatch(setCharacterRelationships(result.relationships));
            dispatch(setCharacterDetectionStatus('success'));
            
            return result;
        } catch (error) {
            const err = error instanceof Error ? error : new Error('Unknown error in character detection');
            dispatch(setCharacterDetectionError(err));
            throw err;
        }
    }, [dispatch]);

    const updateCharacterTraits = useCallback(async (
        characterId: string,
        text: string
    ) => {
        try {
            const character = characters.find(c => c.id === characterId);
            if (!character) {
                throw new Error(`Character with id ${characterId} not found`);
            }

            const updatedCharacter = await characterDetector.updateCharacterTraits(character, text);
            
            dispatch(setCharacters(
                characters.map(c => c.id === characterId ? updatedCharacter : c)
            ));

            return updatedCharacter;
        } catch (error) {
            const err = error instanceof Error ? error : new Error('Unknown error in trait update');
            dispatch(setCharacterDetectionError(err));
            throw err;
        }
    }, [dispatch, characters]);

    const analyzeRelationships = useCallback(async (text: string) => {
        try {
            dispatch(setCharacterDetectionStatus('loading'));
            
            const result = await characterDetector.analyzeRelationships(characters, text);
            
            dispatch(setCharacterRelationships(result.relationships));
            dispatch(setCharacterDetectionStatus('success'));
            
            return result;
        } catch (error) {
            const err = error instanceof Error ? error : new Error('Unknown error in relationship analysis');
            dispatch(setCharacterDetectionError(err));
            throw err;
        }
    }, [dispatch, characters]);

    return {
        characters,
        relationships,
        status,
        error,
        detectCharacters,
        updateCharacterTraits,
        analyzeRelationships,
        isLoading: status === 'loading',
        isError: status === 'error',
        isSuccess: status === 'success'
    };
}; 

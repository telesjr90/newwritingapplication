import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedCharacter } from '@/features/visualization/components/characters/store/slices/uiSlice';
import { CharacterNode, Relationship, CharacterTrait } from '@/features/visualization/components/characters/types/analysis';
import { Tooltip } from 'common';

interface Props {
    characters: CharacterNode[];
    relationships: Relationship[];
    traits: Map<string, CharacterTrait[]>;
    className?: string;
}

const CharacterList: React.FC<Props> = ({
    characters,
    relationships,
    traits,
    className
}) => {
    const dispatch = useDispatch();
    const selectedCharacterId = useSelector(
        (state: any) => state.ui.selectedCharacterId
    );

    const handleCharacterClick = (characterId: string) => {
        dispatch(setSelectedCharacter(characterId));
    };

    const getCharacterRelationships = (characterId: string) => {
        return relationships.filter(rel => 
            rel.characters.includes(characterId)
        );
    };

    const getCharacterTraits = (characterId: string) => {
        return traits.get(characterId) || [];
    };

    return (
        <div className={`space-y-4 ${className}`}>
            {characters.map(character => (
                <div
                    key={character.id}
                    className={`
                        p-4 rounded-lg border
                        ${selectedCharacterId === character.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200'}
                        cursor-pointer hover:border-blue-300
                        transition-colors duration-200
                    `}
                    onClick={() => handleCharacterClick(character.id)}
                >
                    <h3 className="text-lg font-semibold mb-2">
                        {character.name}
                        <span className="text-sm text-gray-500 ml-2">
                            ({character.mentions} mentions)
                        </span>
                    </h3>

                    <div className="space-y-2">
                        {/* Traits */}
                        <div className="flex flex-wrap gap-2">
                            {getCharacterTraits(character.id).map((trait, index) => (
                                <Tooltip
                                    key={index}
                                    content={trait.evidence}
                                >
                                    <span className="
                                        px-2 py-1 text-sm
                                        bg-gray-100 rounded-full
                                    ">
                                        {trait.category}: {trait.value}
                                    </span>
                                </Tooltip>
                            ))}
                        </div>

                        {/* Relationships */}
                        <div className="flex flex-wrap gap-2">
                            {getCharacterRelationships(character.id).map((rel, index) => {
                                const otherCharId = rel.characters.find(
                                    id => id !== character.id
                                )!;
                                const otherChar = characters.find(
                                    c => c.id === otherCharId
                                )!;

                                return (
                                    <Tooltip
                                        key={index}
                                        content={`Confidence: ${(rel.confidence * 100).toFixed(0)}%`}
                                    >
                                        <span className="
                                            px-2 py-1 text-sm
                                            bg-blue-100 rounded-full
                                        ">
                                            {rel.type} of {otherChar.name}
                                        </span>
                                    </Tooltip>
                                );
                            })}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default CharacterList; 

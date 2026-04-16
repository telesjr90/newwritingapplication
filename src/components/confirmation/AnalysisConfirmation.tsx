import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Edit2, AlertTriangle } from 'lucide-react';
import type { 
    DetectedCharacter,
    CharacterTrait,
    Relationship
} from '@/components/confirmation/types/character';

interface AnalysisConfirmationProps {
    detectedEntities: {
        characters: DetectedCharacter[];
        traits: Map<string, CharacterTrait[]>;
        relationships: Map<string, Relationship[]>;
    };
    onConfirm: (confirmed: {
        characters: DetectedCharacter[];
        traits: Map<string, CharacterTrait[]>;
        relationships: Map<string, Relationship[]>;
    }) => void;
    onCancel: () => void;
}

export const AnalysisConfirmation: React.FC<AnalysisConfirmationProps> = ({
    detectedEntities,
    onConfirm,
    onCancel
}) => {
    const [editedEntities, setEditedEntities] = useState(detectedEntities);
    const [selectedCharacter, setSelectedCharacter] = useState<string | null>(null);
    const [confirmationState, setConfirmationState] = useState<Record<string, boolean>>({});

    const handleCharacterConfirm = (characterName: string, confirmed: boolean) => {
        setConfirmationState(prev => ({
            ...prev,
            [characterName]: confirmed
        }));
    };

    const handleCharacterEdit = (character: DetectedCharacter) => {
        setEditedEntities(prev => ({
            ...prev,
            characters: prev.characters.map(c => 
                c.name === character.name ? character : c
            )
        }));
    };

    const handleTraitEdit = (characterName: string, traits: CharacterTrait[]) => {
        setEditedEntities(prev => ({
            ...prev,
            traits: new Map(prev.traits).set(characterName, traits)
        }));
    };

    const handleRelationshipEdit = (characterName: string, relationships: Relationship[]) => {
        setEditedEntities(prev => ({
            ...prev,
            relationships: new Map(prev.relationships).set(characterName, relationships)
        }));
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Confirm Analysis Results</h2>
            
            {/* Character List */}
            <div className="space-y-4 mb-8">
                {editedEntities.characters.map(character => (
                    <CharacterConfirmationCard
                        key={character.name}
                        character={character}
                        traits={editedEntities.traits.get(character.name) || []}
                        relationships={editedEntities.relationships.get(character.name) || []}
                        isConfirmed={confirmationState[character.name]}
                        onConfirm={(confirmed) => handleCharacterConfirm(character.name, confirmed)}
                        onEdit={() => setSelectedCharacter(character.name)}
                    />
                ))}
            </div>

            {/* Edit Modal */}
            <AnimatePresence>
                {selectedCharacter && (
                    <CharacterEditModal
                        character={editedEntities.characters.find(c => c.name === selectedCharacter)!}
                        traits={editedEntities.traits.get(selectedCharacter) || []}
                        relationships={editedEntities.relationships.get(selectedCharacter) || []}
                        onSave={(character, traits, relationships) => {
                            handleCharacterEdit(character);
                            handleTraitEdit(character.name, traits);
                            handleRelationshipEdit(character.name, relationships);
                            setSelectedCharacter(null);
                        }}
                        onClose={() => setSelectedCharacter(null)}
                    />
                )}
            </AnimatePresence>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4 mt-6">
                <button
                    onClick={onCancel}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md"
                >
                    Cancel
                </button>
                <button
                    onClick={() => onConfirm(editedEntities)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                    disabled={Object.keys(confirmationState).length === 0}
                >
                    Confirm All
                </button>
            </div>
        </div>
    );
};

interface CharacterConfirmationCardProps {
    character: DetectedCharacter;
    traits: CharacterTrait[];
    relationships: Relationship[];
    isConfirmed?: boolean;
    onConfirm: (confirmed: boolean) => void;
    onEdit: () => void;
}

const CharacterConfirmationCard: React.FC<CharacterConfirmationCardProps> = ({
    character,
    traits,
    relationships,
    isConfirmed,
    onConfirm,
    onEdit
}) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 border rounded-lg ${
                isConfirmed ? 'border-green-500 bg-green-50' : 'border-gray-200'
            }`}
        >
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-lg font-semibold">{character.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>Confidence: {Math.round(character.occurrences[0].confidence * 100)}%</span>
                        {character.occurrences[0].confidence < 0.7 && (
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onConfirm(true)}
                        className={`p-2 rounded-full ${
                            isConfirmed ? 'bg-green-500 text-white' : 'text-gray-400 hover:bg-gray-100'
                        }`}
                    >
                        <Check className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => onConfirm(false)}
                        className={`p-2 rounded-full ${
                            isConfirmed === false ? 'bg-red-500 text-white' : 'text-gray-400 hover:bg-gray-100'
                        }`}
                    >
                        <X className="h-5 w-5" />
                    </button>
                    <button
                        onClick={onEdit}
                        className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"
                    >
                        <Edit2 className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Preview of traits and relationships */}
            <div className="mt-4 space-y-2">
                {traits.length > 0 && (
                    <div className="text-sm">
                        <span className="font-medium">Traits: </span>
                        {traits.slice(0, 3).map(t => t.name).join(', ')}
                        {traits.length > 3 && ' ...'}
                    </div>
                )}
                {relationships.length > 0 && (
                    <div className="text-sm">
                        <span className="font-medium">Relationships: </span>
                        {relationships.slice(0, 3).map(r => `${r.type} of ${r.targetId}`).join(', ')}
                        {relationships.length > 3 && ' ...'}
                    </div>
                )}
            </div>
        </motion.div>
    );
}; 

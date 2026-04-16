import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import type { 
    DetectedCharacter, 
    CharacterTrait, 
    Relationship,
    RelationshipType 
} from '@/components/confirmation/types/character';

interface CharacterEditModalProps {
    character: DetectedCharacter;
    traits: CharacterTrait[];
    relationships: Relationship[];
    onSave: (
        character: DetectedCharacter,
        traits: CharacterTrait[],
        relationships: Relationship[]
    ) => void;
    onClose: () => void;
}

export const CharacterEditModal: React.FC<CharacterEditModalProps> = ({
    character,
    traits: initialTraits,
    relationships: initialRelationships,
    onSave,
    onClose
}) => {
    const [editedCharacter, setEditedCharacter] = useState(character);
    const [traits, setTraits] = useState(initialTraits);
    const [relationships, setRelationships] = useState(initialRelationships);
    const [activeSection, setActiveSection] = useState<'traits' | 'relationships' | 'occurrences'>('traits');

    const relationshipTypes: RelationshipType[] = [
        'family', 'friend', 'enemy', 'mentor', 'student', 'ally', 'rival'
    ];

    const handleAddTrait = () => {
        setTraits([...traits, {
            name: '',
            category: 'personality',
            initialValue: 1,
            finalValue: 1,
            confidence: 0.5
        }]);
    };

    const handleAddRelationship = () => {
        setRelationships([...relationships, {
            targetId: '',
            type: 'friend',
            strength: 0.5,
            confidence: 0.5,
            evolution: []
        }]);
    };

    const handleSave = () => {
        onSave(editedCharacter, traits, relationships);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        >
            <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
            >
                {/* Header */}
                <div className="p-6 border-b">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold">Edit Character</h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                    <input
                        type="text"
                        value={editedCharacter.name}
                        onChange={(e) => setEditedCharacter({
                            ...editedCharacter,
                            name: e.target.value
                        })}
                        className="mt-4 w-full p-2 border rounded-md"
                    />
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                    {/* Section Tabs */}
                    <div className="flex gap-4 mb-6">
                        {(['traits', 'relationships', 'occurrences'] as const).map(section => (
                            <button
                                key={section}
                                onClick={() => setActiveSection(section)}
                                className={`px-4 py-2 rounded-md ${
                                    activeSection === section
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {section.charAt(0).toUpperCase() + section.slice(1)}
                            </button>
                        ))}
                    </div>

                    {/* Traits Section */}
                    {activeSection === 'traits' && (
                        <div className="space-y-4">
                            {traits.map((trait, index) => (
                                <div key={index} className="flex items-center gap-4">
                                    <input
                                        type="text"
                                        value={trait.name}
                                        onChange={(e) => {
                                            const newTraits = [...traits];
                                            newTraits[index] = { ...trait, name: e.target.value };
                                            setTraits(newTraits);
                                        }}
                                        className="flex-1 p-2 border rounded-md"
                                        placeholder="Trait name"
                                    />
                                    <select
                                        value={trait.category}
                                        onChange={(e) => {
                                            const newTraits = [...traits];
                                            newTraits[index] = { ...trait, category: e.target.value };
                                            setTraits(newTraits);
                                        }}
                                        className="p-2 border rounded-md"
                                    >
                                        <option value="personality">Personality</option>
                                        <option value="physical">Physical</option>
                                        <option value="behavioral">Behavioral</option>
                                    </select>
                                    <button
                                        onClick={() => setTraits(traits.filter((_, i) => i !== index))}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-full"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={handleAddTrait}
                                className="flex items-center gap-2 text-blue-500 hover:text-blue-600"
                            >
                                <Plus className="h-4 w-4" />
                                Add Trait
                            </button>
                        </div>
                    )}

                    {/* Relationships Section */}
                    {activeSection === 'relationships' && (
                        <div className="space-y-4">
                            {relationships.map((relationship, index) => (
                                <div key={index} className="flex items-center gap-4">
                                    <select
                                        value={relationship.type}
                                        onChange={(e) => {
                                            const newRelationships = [...relationships];
                                            newRelationships[index] = {
                                                ...relationship,
                                                type: e.target.value as RelationshipType
                                            };
                                            setRelationships(newRelationships);
                                        }}
                                        className="p-2 border rounded-md"
                                    >
                                        {relationshipTypes.map(type => (
                                            <option key={type} value={type}>
                                                {type.charAt(0).toUpperCase() + type.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="text"
                                        value={relationship.targetId}
                                        onChange={(e) => {
                                            const newRelationships = [...relationships];
                                            newRelationships[index] = {
                                                ...relationship,
                                                targetId: e.target.value
                                            };
                                            setRelationships(newRelationships);
                                        }}
                                        className="flex-1 p-2 border rounded-md"
                                        placeholder="Related character"
                                    />
                                    <button
                                        onClick={() => setRelationships(relationships.filter((_, i) => i !== index))}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-full"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={handleAddRelationship}
                                className="flex items-center gap-2 text-blue-500 hover:text-blue-600"
                            >
                                <Plus className="h-4 w-4" />
                                Add Relationship
                            </button>
                        </div>
                    )}

                    {/* Occurrences Section */}
                    {activeSection === 'occurrences' && (
                        <div className="space-y-4">
                            {editedCharacter.occurrences.map((occurrence, index) => (
                                <div key={index} className="p-4 border rounded-lg">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm text-gray-500">
                                            Line {occurrence.lineNumber}
                                        </span>
                                        <span className="text-sm text-gray-500">
                                            Confidence: {Math.round(occurrence.confidence * 100)}%
                                        </span>
                                    </div>
                                    <p className="text-gray-700">{occurrence.context}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t bg-gray-50">
                    <div className="flex justify-end gap-4">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}; 

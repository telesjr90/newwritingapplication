"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalysisConfirmation = void 0;
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const AnalysisConfirmation = ({ detectedEntities, onConfirm, onCancel }) => {
    const [editedEntities, setEditedEntities] = (0, react_1.useState)(detectedEntities);
    const [selectedCharacter, setSelectedCharacter] = (0, react_1.useState)(null);
    const [confirmationState, setConfirmationState] = (0, react_1.useState)({});
    const handleCharacterConfirm = (characterName, confirmed) => {
        setConfirmationState(prev => ({
            ...prev,
            [characterName]: confirmed
        }));
    };
    const handleCharacterEdit = (character) => {
        setEditedEntities(prev => ({
            ...prev,
            characters: prev.characters.map(c => c.name === character.name ? character : c)
        }));
    };
    const handleTraitEdit = (characterName, traits) => {
        setEditedEntities(prev => ({
            ...prev,
            traits: new Map(prev.traits).set(characterName, traits)
        }));
    };
    const handleRelationshipEdit = (characterName, relationships) => {
        setEditedEntities(prev => ({
            ...prev,
            relationships: new Map(prev.relationships).set(characterName, relationships)
        }));
    };
    return (<div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Confirm Analysis Results</h2>
            
            {/* Character List */}
            <div className="space-y-4 mb-8">
                {editedEntities.characters.map(character => (<CharacterConfirmationCard key={character.name} character={character} traits={editedEntities.traits.get(character.name) || []} relationships={editedEntities.relationships.get(character.name) || []} isConfirmed={confirmationState[character.name]} onConfirm={(confirmed) => handleCharacterConfirm(character.name, confirmed)} onEdit={() => setSelectedCharacter(character.name)}/>))}
            </div>

            {/* Edit Modal */}
            <framer_motion_1.AnimatePresence>
                {selectedCharacter && (<CharacterEditModal character={editedEntities.characters.find(c => c.name === selectedCharacter)} traits={editedEntities.traits.get(selectedCharacter) || []} relationships={editedEntities.relationships.get(selectedCharacter) || []} onSave={(character, traits, relationships) => {
                handleCharacterEdit(character);
                handleTraitEdit(character.name, traits);
                handleRelationshipEdit(character.name, relationships);
                setSelectedCharacter(null);
            }} onClose={() => setSelectedCharacter(null)}/>)}
            </framer_motion_1.AnimatePresence>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4 mt-6">
                <button onClick={onCancel} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md">
                    Cancel
                </button>
                <button onClick={() => onConfirm(editedEntities)} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600" disabled={Object.keys(confirmationState).length === 0}>
                    Confirm All
                </button>
            </div>
        </div>);
};
exports.AnalysisConfirmation = AnalysisConfirmation;
const CharacterConfirmationCard = ({ character, traits, relationships, isConfirmed, onConfirm, onEdit }) => {
    return (<framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`p-4 border rounded-lg ${isConfirmed ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-lg font-semibold">{character.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>Confidence: {Math.round(character.occurrences[0].confidence * 100)}%</span>
                        {character.occurrences[0].confidence < 0.7 && (<lucide_react_1.AlertTriangle className="h-4 w-4 text-yellow-500"/>)}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => onConfirm(true)} className={`p-2 rounded-full ${isConfirmed ? 'bg-green-500 text-white' : 'text-gray-400 hover:bg-gray-100'}`}>
                        <lucide_react_1.Check className="h-5 w-5"/>
                    </button>
                    <button onClick={() => onConfirm(false)} className={`p-2 rounded-full ${isConfirmed === false ? 'bg-red-500 text-white' : 'text-gray-400 hover:bg-gray-100'}`}>
                        <lucide_react_1.X className="h-5 w-5"/>
                    </button>
                    <button onClick={onEdit} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
                        <lucide_react_1.Edit2 className="h-5 w-5"/>
                    </button>
                </div>
            </div>

            {/* Preview of traits and relationships */}
            <div className="mt-4 space-y-2">
                {traits.length > 0 && (<div className="text-sm">
                        <span className="font-medium">Traits: </span>
                        {traits.slice(0, 3).map(t => t.name).join(', ')}
                        {traits.length > 3 && ' ...'}
                    </div>)}
                {relationships.length > 0 && (<div className="text-sm">
                        <span className="font-medium">Relationships: </span>
                        {relationships.slice(0, 3).map(r => `${r.type} of ${r.targetId}`).join(', ')}
                        {relationships.length > 3 && ' ...'}
                    </div>)}
            </div>
        </framer_motion_1.motion.div>);
};

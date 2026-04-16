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
exports.CharacterEditModal = void 0;
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const CharacterEditModal = ({ character, traits: initialTraits, relationships: initialRelationships, onSave, onClose }) => {
    const [editedCharacter, setEditedCharacter] = (0, react_1.useState)(character);
    const [traits, setTraits] = (0, react_1.useState)(initialTraits);
    const [relationships, setRelationships] = (0, react_1.useState)(initialRelationships);
    const [activeSection, setActiveSection] = (0, react_1.useState)('traits');
    const relationshipTypes = [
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
    return (<framer_motion_1.motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <framer_motion_1.motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold">Edit Character</h2>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                            <lucide_react_1.X className="h-5 w-5"/>
                        </button>
                    </div>
                    <input type="text" value={editedCharacter.name} onChange={(e) => setEditedCharacter({
            ...editedCharacter,
            name: e.target.value
        })} className="mt-4 w-full p-2 border rounded-md"/>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                    {/* Section Tabs */}
                    <div className="flex gap-4 mb-6">
                        {['traits', 'relationships', 'occurrences'].map(section => (<button key={section} onClick={() => setActiveSection(section)} className={`px-4 py-2 rounded-md ${activeSection === section
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                                {section.charAt(0).toUpperCase() + section.slice(1)}
                            </button>))}
                    </div>

                    {/* Traits Section */}
                    {activeSection === 'traits' && (<div className="space-y-4">
                            {traits.map((trait, index) => (<div key={index} className="flex items-center gap-4">
                                    <input type="text" value={trait.name} onChange={(e) => {
                    const newTraits = [...traits];
                    newTraits[index] = { ...trait, name: e.target.value };
                    setTraits(newTraits);
                }} className="flex-1 p-2 border rounded-md" placeholder="Trait name"/>
                                    <select value={trait.category} onChange={(e) => {
                    const newTraits = [...traits];
                    newTraits[index] = { ...trait, category: e.target.value };
                    setTraits(newTraits);
                }} className="p-2 border rounded-md">
                                        <option value="personality">Personality</option>
                                        <option value="physical">Physical</option>
                                        <option value="behavioral">Behavioral</option>
                                    </select>
                                    <button onClick={() => setTraits(traits.filter((_, i) => i !== index))} className="p-2 text-red-500 hover:bg-red-50 rounded-full">
                                        <lucide_react_1.Trash2 className="h-5 w-5"/>
                                    </button>
                                </div>))}
                            <button onClick={handleAddTrait} className="flex items-center gap-2 text-blue-500 hover:text-blue-600">
                                <lucide_react_1.Plus className="h-4 w-4"/>
                                Add Trait
                            </button>
                        </div>)}

                    {/* Relationships Section */}
                    {activeSection === 'relationships' && (<div className="space-y-4">
                            {relationships.map((relationship, index) => (<div key={index} className="flex items-center gap-4">
                                    <select value={relationship.type} onChange={(e) => {
                    const newRelationships = [...relationships];
                    newRelationships[index] = {
                        ...relationship,
                        type: e.target.value
                    };
                    setRelationships(newRelationships);
                }} className="p-2 border rounded-md">
                                        {relationshipTypes.map(type => (<option key={type} value={type}>
                                                {type.charAt(0).toUpperCase() + type.slice(1)}
                                            </option>))}
                                    </select>
                                    <input type="text" value={relationship.targetId} onChange={(e) => {
                    const newRelationships = [...relationships];
                    newRelationships[index] = {
                        ...relationship,
                        targetId: e.target.value
                    };
                    setRelationships(newRelationships);
                }} className="flex-1 p-2 border rounded-md" placeholder="Related character"/>
                                    <button onClick={() => setRelationships(relationships.filter((_, i) => i !== index))} className="p-2 text-red-500 hover:bg-red-50 rounded-full">
                                        <lucide_react_1.Trash2 className="h-5 w-5"/>
                                    </button>
                                </div>))}
                            <button onClick={handleAddRelationship} className="flex items-center gap-2 text-blue-500 hover:text-blue-600">
                                <lucide_react_1.Plus className="h-4 w-4"/>
                                Add Relationship
                            </button>
                        </div>)}

                    {/* Occurrences Section */}
                    {activeSection === 'occurrences' && (<div className="space-y-4">
                            {editedCharacter.occurrences.map((occurrence, index) => (<div key={index} className="p-4 border rounded-lg">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm text-gray-500">
                                            Line {occurrence.lineNumber}
                                        </span>
                                        <span className="text-sm text-gray-500">
                                            Confidence: {Math.round(occurrence.confidence * 100)}%
                                        </span>
                                    </div>
                                    <p className="text-gray-700">{occurrence.context}</p>
                                </div>))}
                        </div>)}
                </div>

                {/* Footer */}
                <div className="p-6 border-t bg-gray-50">
                    <div className="flex justify-end gap-4">
                        <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md">
                            Cancel
                        </button>
                        <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
                            Save Changes
                        </button>
                    </div>
                </div>
            </framer_motion_1.motion.div>
        </framer_motion_1.motion.div>);
};
exports.CharacterEditModal = CharacterEditModal;

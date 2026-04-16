"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_redux_1 = require("react-redux");
const uiSlice_1 = require("../../store/slices/uiSlice");
const common_1 = require("../common");
const CharacterList = ({ characters, relationships, traits, className }) => {
    const dispatch = (0, react_redux_1.useDispatch)();
    const selectedCharacterId = (0, react_redux_1.useSelector)((state) => state.ui.selectedCharacterId);
    const handleCharacterClick = (characterId) => {
        dispatch((0, uiSlice_1.setSelectedCharacter)(characterId));
    };
    const getCharacterRelationships = (characterId) => {
        return relationships.filter(rel => rel.characters.includes(characterId));
    };
    const getCharacterTraits = (characterId) => {
        return traits.get(characterId) || [];
    };
    return (<div className={`space-y-4 ${className}`}>
            {characters.map(character => (<div key={character.id} className={`
                        p-4 rounded-lg border
                        ${selectedCharacterId === character.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200'}
                        cursor-pointer hover:border-blue-300
                        transition-colors duration-200
                    `} onClick={() => handleCharacterClick(character.id)}>
                    <h3 className="text-lg font-semibold mb-2">
                        {character.name}
                        <span className="text-sm text-gray-500 ml-2">
                            ({character.mentions} mentions)
                        </span>
                    </h3>

                    <div className="space-y-2">
                        {/* Traits */}
                        <div className="flex flex-wrap gap-2">
                            {getCharacterTraits(character.id).map((trait, index) => (<common_1.Tooltip key={index} content={trait.evidence}>
                                    <span className="
                                        px-2 py-1 text-sm
                                        bg-gray-100 rounded-full
                                    ">
                                        {trait.category}: {trait.value}
                                    </span>
                                </common_1.Tooltip>))}
                        </div>

                        {/* Relationships */}
                        <div className="flex flex-wrap gap-2">
                            {getCharacterRelationships(character.id).map((rel, index) => {
                const otherCharId = rel.characters.find(id => id !== character.id);
                const otherChar = characters.find(c => c.id === otherCharId);
                return (<common_1.Tooltip key={index} content={`Confidence: ${(rel.confidence * 100).toFixed(0)}%`}>
                                        <span className="
                                            px-2 py-1 text-sm
                                            bg-blue-100 rounded-full
                                        ">
                                            {rel.type} of {otherChar.name}
                                        </span>
                                    </common_1.Tooltip>);
            })}
                        </div>
                    </div>
                </div>))}
        </div>);
};
exports.default = CharacterList;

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
const react_1 = __importStar(require("react"));
const CharacterRelationshipBuilder = () => {
    const [characters, setCharacters] = (0, react_1.useState)([]);
    const [relationships, setRelationships] = (0, react_1.useState)({});
    const [characterName, setCharacterName] = (0, react_1.useState)('');
    const [relationshipType, setRelationshipType] = (0, react_1.useState)('');
    const [selectedCharacterId, setSelectedCharacterId] = (0, react_1.useState)('');
    const handleAddCharacter = () => {
        const newCharacter = { id: Date.now().toString(), name: characterName, description: '' };
        setCharacters([...characters, newCharacter]);
        setCharacterName('');
    };
    const handleAddRelationship = () => {
        const newRelationship = { characterId: selectedCharacterId, type: relationshipType };
        setRelationships({
            ...relationships,
            [selectedCharacterId]: [...(relationships[selectedCharacterId] || []), newRelationship],
        });
        setRelationshipType('');
    };
    return (<div>
      <h2>Character Relationship Builder</h2>
      <input type="text" value={characterName} onChange={(e) => setCharacterName(e.target.value)} placeholder="Character Name"/>
      <button onClick={handleAddCharacter}>Add Character</button>
      <select onChange={(e) => setSelectedCharacterId(e.target.value)}>
        <option value="">Select Character</option>
        {characters.map((character) => (<option key={character.id} value={character.id}>{character.name}</option>))}
      </select>
      <input type="text" value={relationshipType} onChange={(e) => setRelationshipType(e.target.value)} placeholder="Relationship Type"/>
      <button onClick={handleAddRelationship}>Add Relationship</button>
      <ul>
        {characters.map((character) => (<li key={character.id}>
            {character.name}
            <ul>
              {(relationships[character.id] || []).map((rel, index) => (<li key={index}>{rel.type}</li>))}
            </ul>
          </li>))}
      </ul>
    </div>);
};
exports.default = CharacterRelationshipBuilder;

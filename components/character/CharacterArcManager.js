"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CharacterArcManager = void 0;
const react_1 = require("react");
const CharacterContext_1 = require("../../contexts/CharacterContext");
const CharacterArcChart_1 = require("./CharacterArcChart");
const CharacterNetwork_1 = require("./CharacterNetwork");
const CharacterDetailsPanel_1 = require("./CharacterDetailsPanel");
const lucide_react_1 = require("lucide-react");
const CharacterArcManager = () => {
    const { characters, arcs, addCharacter, updateCharacter } = (0, CharacterContext_1.useCharacter)();
    const [selectedCharacterId, setSelectedCharacterId] = (0, react_1.useState)(null);
    const selectedCharacter = characters.find(c => c.id === selectedCharacterId);
    const selectedArc = arcs.find(a => a.characterId === selectedCharacterId);
    return (<div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Character Arcs</h2>
        <button className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center gap-2" onClick={() => { }}>
          <lucide_react_1.Plus className="h-4 w-4"/>
          Add Character
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          {/* Character List */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-4">Characters</h3>
            <div className="space-y-2">
              {characters.map(character => (<button key={character.id} className={`w-full text-left px-4 py-2 rounded-md hover:bg-gray-100 ${selectedCharacterId === character.id ? 'bg-gray-100' : ''}`} onClick={() => setSelectedCharacterId(character.id)}>
                  <span className="font-medium">{character.name}</span>
                  <span className="text-sm text-gray-500 ml-2">
                    ({character.type})
                  </span>
                </button>))}
            </div>
          </div>

          {/* Character Network */}
          <CharacterNetwork_1.CharacterNetwork characters={characters}/>
        </div>

        <div className="space-y-6">
          {selectedCharacter && selectedArc ? (<>
              <CharacterDetailsPanel_1.CharacterDetailsPanel character={selectedCharacter} arc={selectedArc} onUpdate={(updatedCharacter, updatedArc) => {
                updateCharacter(selectedCharacter.id, updatedCharacter, updatedArc);
            }}/>
              <CharacterArcChart_1.CharacterArcChart arc={selectedArc} plotPoints={[]} // TODO: Implement plot points
        />
            </>) : (<div className="bg-white p-6 rounded-lg shadow-md text-center text-gray-500">
              Select a character to view their details and arc
            </div>)}
        </div>
      </div>
    </div>);
};
exports.CharacterArcManager = CharacterArcManager;

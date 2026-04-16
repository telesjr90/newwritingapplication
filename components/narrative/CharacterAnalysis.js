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
exports.CharacterAnalysis = void 0;
const react_1 = __importStar(require("react"));
const CharacterRelationships_1 = require("../chat/CharacterRelationships");
const RelationshipDetails_1 = require("../chat/RelationshipDetails");
const CharacterAnalysis = ({ characters }) => {
    const [selectedCharacter, setSelectedCharacter] = (0, react_1.useState)(null);
    return (<div className="space-y-6">
      <h2 className="text-xl font-semibold">Character Analysis</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Character Network Visualization */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4">Character Relationships</h3>
          <CharacterRelationships_1.CharacterRelationships characters={characters} onCharacterSelect={setSelectedCharacter}/>
        </div>

        {/* Character Details Panel */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4">Character Details</h3>
          {selectedCharacter ? (<RelationshipDetails_1.RelationshipDetails character={selectedCharacter} characters={characters}/>) : (<div className="text-gray-500 text-center py-8">
              Select a character to view details
            </div>)}
        </div>
      </div>
    </div>);
};
exports.CharacterAnalysis = CharacterAnalysis;

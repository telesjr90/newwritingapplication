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
const firebaseConfig_1 = require("../../firebaseConfig");
const CharacterArcEditor = () => {
    const [characterId, setCharacterId] = (0, react_1.useState)('');
    const [description, setDescription] = (0, react_1.useState)('');
    const [progression, setProgression] = (0, react_1.useState)([]);
    const [connections, setConnections] = (0, react_1.useState)([]);
    const handleAddArc = () => {
        const newArc = {
            id: Date.now().toString(),
            characterId,
            description,
            progression,
            connections,
        };
        firebaseConfig_1.database.ref('characterArcs').push(newArc); // Save to Firebase
        // Reset fields
        setCharacterId('');
        setDescription('');
        setProgression([]);
        setConnections([]);
    };
    return (<div>
      <h2>Character Arc Editor</h2>
      <input type="text" value={characterId} onChange={(e) => setCharacterId(e.target.value)} placeholder="Character ID"/>
      <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Arc Description"/>
      {/* Add UI for progression and connections */}
      <button onClick={handleAddArc}>Add Character Arc</button>
    </div>);
};
exports.default = CharacterArcEditor;

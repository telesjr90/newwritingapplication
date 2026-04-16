"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CharacterProvider = CharacterProvider;
exports.useCharacter = useCharacter;
const react_1 = require("react");
const CharacterContext = (0, react_1.createContext)(undefined);
function CharacterProvider({ children }) {
    const [characters, setCharacters] = (0, react_1.useState)([]);
    const [arcs, setArcs] = (0, react_1.useState)([]);
    const addCharacter = (0, react_1.useCallback)((character, arc) => {
        setCharacters(prev => [...prev, character]);
        setArcs(prev => [...prev, arc]);
    }, []);
    const updateCharacter = (0, react_1.useCallback)((characterId, character, arc) => {
        setCharacters(prev => prev.map(c => c.id === characterId ? character : c));
        setArcs(prev => prev.map(a => a.characterId === characterId ? arc : a));
    }, []);
    const deleteCharacter = (0, react_1.useCallback)((characterId) => {
        setCharacters(prev => prev.filter(c => c.id !== characterId));
        setArcs(prev => prev.filter(a => a.characterId !== characterId));
    }, []);
    const getCharacterArc = (0, react_1.useCallback)((characterId) => {
        return arcs.find(arc => arc.characterId === characterId);
    }, [arcs]);
    const value = {
        characters,
        arcs,
        addCharacter,
        updateCharacter,
        deleteCharacter,
        getCharacterArc
    };
    return (<CharacterContext.Provider value={value}>
      {children}
    </CharacterContext.Provider>);
}
function useCharacter() {
    const context = (0, react_1.useContext)(CharacterContext);
    if (context === undefined) {
        throw new Error('useCharacter must be used within a CharacterProvider');
    }
    return context;
}

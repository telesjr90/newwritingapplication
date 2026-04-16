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
exports.NarrativeProvider = NarrativeProvider;
exports.useNarrative = useNarrative;
const react_1 = __importStar(require("react"));
const initialState = {
    characters: [],
    plotPoints: [],
    currentScene: null,
    isLoading: false,
    error: null
};
function narrativeReducer(state, action) {
    switch (action.type) {
        case 'ADD_CHARACTER':
            return {
                ...state,
                characters: [...state.characters, action.payload]
            };
        case 'UPDATE_CHARACTER':
            return {
                ...state,
                characters: state.characters.map(char => char.id === action.payload.id ? action.payload : char)
            };
        case 'ADD_PLOT_POINT':
            return {
                ...state,
                plotPoints: [...state.plotPoints, action.payload]
            };
        case 'SET_CURRENT_SCENE':
            return {
                ...state,
                currentScene: action.payload
            };
        case 'SET_LOADING':
            return {
                ...state,
                isLoading: action.payload
            };
        case 'SET_ERROR':
            return {
                ...state,
                error: action.payload
            };
        default:
            return state;
    }
}
const NarrativeContext = (0, react_1.createContext)(undefined);
function NarrativeProvider({ children }) {
    const [state, dispatch] = (0, react_1.useReducer)(narrativeReducer, initialState);
    return (<NarrativeContext.Provider value={{ state, dispatch }}>
            {children}
        </NarrativeContext.Provider>);
}
function useNarrative() {
    const context = (0, react_1.useContext)(NarrativeContext);
    if (context === undefined) {
        throw new Error('useNarrative must be used within a NarrativeProvider');
    }
    return context;
}

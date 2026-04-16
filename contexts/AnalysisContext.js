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
exports.useAnalysis = exports.AnalysisProvider = void 0;
const react_1 = __importStar(require("react"));
const AnalysisContext = (0, react_1.createContext)(undefined);
const AnalysisProvider = ({ children }) => {
    const [state, setState] = (0, react_1.useState)({
        currentSystem: null,
        analysisResult: null,
        loading: false,
        error: null
    });
    const setCurrentSystem = (system) => {
        setState(prev => ({ ...prev, currentSystem: system, error: null }));
    };
    const updateAnalysis = (result) => {
        setState(prev => ({ ...prev, analysisResult: result, error: null }));
    };
    const clearAnalysis = () => {
        setState(prev => ({
            ...prev,
            currentSystem: null,
            analysisResult: null,
            error: null
        }));
    };
    const setError = (error) => {
        setState(prev => ({ ...prev, error }));
    };
    return (<AnalysisContext.Provider value={{
            ...state,
            setCurrentSystem,
            updateAnalysis,
            clearAnalysis,
            setError
        }}>
      {children}
    </AnalysisContext.Provider>);
};
exports.AnalysisProvider = AnalysisProvider;
const useAnalysis = () => {
    const context = (0, react_1.useContext)(AnalysisContext);
    if (context === undefined) {
        throw new Error('useAnalysis must be used within an AnalysisProvider');
    }
    return context;
};
exports.useAnalysis = useAnalysis;

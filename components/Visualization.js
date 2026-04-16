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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const react_redux_1 = require("react-redux");
const CharacterGraph_1 = __importDefault(require("./visualizations/CharacterGraph"));
const CharacterList_1 = __importDefault(require("./visualizations/CharacterList"));
const VisualizationControls_1 = __importDefault(require("./visualizations/VisualizationControls"));
const analysisFilters_1 = require("../utils/analysisFilters");
const Visualization = ({ className }) => {
    const results = (0, react_redux_1.useSelector)((state) => state.analysis.results);
    const visualizationMode = (0, react_redux_1.useSelector)((state) => state.ui.visualizationMode);
    const filters = (0, react_redux_1.useSelector)((state) => state.ui.filters);
    const filteredResults = (0, react_1.useMemo)(() => {
        if (!results)
            return null;
        return (0, analysisFilters_1.filterResults)(results, filters);
    }, [results, filters]);
    if (!filteredResults) {
        return (<div className={`${className} flex items-center justify-center`}>
                <p className="text-gray-500">
                    No analysis results to display
                </p>
            </div>);
    }
    return (<div className={className}>
            <VisualizationControls_1.default className="mb-4"/>
            
            <div className="h-full">
                {visualizationMode === 'graph' ? (<CharacterGraph_1.default characters={filteredResults.characters} relationships={filteredResults.relationships} className="h-full"/>) : (<CharacterList_1.default characters={filteredResults.characters} relationships={filteredResults.relationships} traits={filteredResults.traits} className="h-full overflow-auto"/>)}
            </div>
        </div>);
};
exports.default = Visualization;

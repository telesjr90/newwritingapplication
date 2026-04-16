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
exports.NarrativeResults = void 0;
const react_1 = __importStar(require("react"));
const StoryDynamics_1 = require("./StoryDynamics");
const ThemeAnalysis_1 = require("./ThemeAnalysis");
const ConflictAnalysis_1 = require("./ConflictAnalysis");
const CharacterAnalysis_1 = require("./CharacterAnalysis");
const lucide_react_1 = require("lucide-react");
const jspdf_1 = require("jspdf");
const monitoring_1 = require("../../services/monitoring");
const NarrativeResults = ({ analysis }) => {
    (0, react_1.useEffect)(() => {
        monitoring_1.monitoring.logEvent('narrative-analysis-render', {
            hasAnalysis: !!analysis,
            themes: analysis?.themes?.length,
            conflicts: analysis?.conflicts?.length
        });
    }, [analysis]);
    const downloadReport = () => {
        const doc = new jspdf_1.jsPDF();
        // Title
        doc.setFontSize(20);
        doc.text('Narrative Analysis Report', 20, 20);
        // Themes
        doc.setFontSize(16);
        doc.text('Thematic Elements', 20, 40);
        analysis.themes.forEach((theme, index) => {
            doc.setFontSize(12);
            doc.text(`${theme.name} - Strength: ${theme.strength}/5`, 30, 55 + (index * 10));
        });
        // Conflicts
        doc.setFontSize(16);
        doc.text('Conflicts', 20, 120);
        analysis.conflicts.forEach((conflict, index) => {
            doc.setFontSize(12);
            doc.text(`- ${conflict.description}`, 30, 135 + (index * 20), {
                maxWidth: 150
            });
        });
        // Story Elements
        doc.setFontSize(16);
        doc.text('Story Elements', 20, 200);
        analysis.elements.forEach((element, index) => {
            doc.setFontSize(12);
            doc.text(`${element.type}: ${element.name}`, 30, 215 + (index * 10));
        });
        doc.save('narrative-analysis.pdf');
    };
    return (<div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StoryDynamics_1.StoryDynamics analysis={analysis}/>
        <ThemeAnalysis_1.ThemeAnalysis analysis={analysis}/>
      </div>
      
      <CharacterAnalysis_1.CharacterAnalysis characters={analysis.characters}/>
      
      <ConflictAnalysis_1.ConflictAnalysis analysis={analysis}/>
      
      <div className="flex justify-end">
        <button onClick={downloadReport} className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
          <lucide_react_1.Download className="h-4 w-4"/>
          Download Analysis Report
        </button>
      </div>
    </div>);
};
exports.NarrativeResults = NarrativeResults;

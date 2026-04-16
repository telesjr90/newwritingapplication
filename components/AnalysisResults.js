"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalysisResults = void 0;
const react_1 = __importDefault(require("react"));
const AnalysisResults = ({ analysis }) => {
    // Early return with loading state if no analysis
    if (!analysis) {
        return (<div className="flex items-center justify-center h-64">
        <p className="text-gray-500">No analysis results available</p>
      </div>);
    }
    // Safely destructure with default values
    const { characters = [], themes = [], relationships = new Map(), metadata = {
        processedLength: 0,
        chunkCount: 0,
        processingTime: 0
    } } = analysis;
    return (<div className="space-y-8">
      {/* Characters Section */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Characters</h2>
        {characters.length > 0 ? (<ul className="space-y-2">
            {characters.map(char => (<li key={char.id || char.name} className="flex items-center justify-between">
                <span>{char.name}</span>
                {char.type && (<span className="text-sm text-gray-500">{char.type}</span>)}
              </li>))}
          </ul>) : (<p className="text-gray-500">No characters detected</p>)}
      </div>

      {/* Themes Section */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Themes</h2>
        {themes.length > 0 ? (<ul className="space-y-2">
            {themes.map((theme, index) => (<li key={index} className="flex items-center justify-between">
                <span>{theme.name}</span>
                <span className="text-sm text-gray-500">
                  Strength: {theme.strength}
                </span>
              </li>))}
          </ul>) : (<p className="text-gray-500">No themes detected</p>)}
      </div>

      {/* Relationships Section */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Relationships</h2>
        {relationships.size > 0 ? (<ul className="space-y-2">
            {Array.from(relationships).map(([key, value], index) => (<li key={index} className="text-sm">
                {key}: {value}
              </li>))}
          </ul>) : (<p className="text-gray-500">No relationships detected</p>)}
      </div>
    </div>);
};
exports.AnalysisResults = AnalysisResults;

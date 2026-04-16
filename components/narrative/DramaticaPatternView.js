"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DramaticaPatternView = void 0;
const react_1 = __importDefault(require("react"));
const framer_motion_1 = require("framer-motion");
const dramaticaPatterns_1 = require("../../utils/dramaticaPatterns");
const ChartWrapper_1 = require("../charts/ChartWrapper");
const DramaticaPatternView = ({ pattern, onElementClick }) => {
    const quadAnalysis = (0, dramaticaPatterns_1.analyzeDramaticaQuad)(pattern);
    const progressionAnalysis = (0, dramaticaPatterns_1.analyzeProgressionPattern)(pattern);
    return (<div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <QuadrantView pattern={pattern} quadAnalysis={quadAnalysis}/>
        <ProgressionView pattern={pattern} progressionAnalysis={progressionAnalysis}/>
      </div>
      <ElementRelationships pattern={pattern} onElementClick={onElementClick}/>
    </div>);
};
exports.DramaticaPatternView = DramaticaPatternView;
const QuadrantView = ({ pattern, quadAnalysis }) => {
    const quad = dramaticaPatterns_1.DRAMATICA_QUADS[pattern.characteristics.quad];
    return (<div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Quad Analysis</h3>
      <div className="h-48">
        <ChartWrapper_1.RadarChart data={{
            labels: ['Quad Strength', 'Element Balance', 'Dynamic Tension'],
            datasets: [{
                    label: pattern.characteristics.quad,
                    data: [
                        quadAnalysis.quadStrength,
                        quadAnalysis.elementBalance,
                        quadAnalysis.dynamicTension
                    ],
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderColor: 'rgb(59, 130, 246)'
                }]
        }} options={{
            scales: {
                r: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }}/>
      </div>
    </div>);
};
const ProgressionView = ({ pattern, progressionAnalysis }) => {
    return (<div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Progression Analysis</h3>
      <div className="h-48">
        <ChartWrapper_1.LineChart data={{
            labels: pattern.progression.map(p => p.phase),
            datasets: [{
                    label: 'Value',
                    data: pattern.progression.map(p => p.value),
                    borderColor: 'rgb(59, 130, 246)',
                    tension: 0.4
                }]
        }} options={{
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }}/>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {Object.entries(progressionAnalysis).map(([key, value]) => (<div key={key} className="text-center">
            <div className="text-xs text-gray-500">{key}</div>
            <div className="text-sm font-medium">
              {(Number(value) * 100).toFixed(0)}%
            </div>
          </div>))}
      </div>
    </div>);
};
const ElementRelationships = ({ pattern, onElementClick }) => {
    const quad = dramaticaPatterns_1.DRAMATICA_QUADS[pattern.characteristics.quad];
    return (<div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Element Relationships</h3>
      <div className="grid grid-cols-2 gap-4">
        {quad.opposites.map(([a, b], index) => (<div key={index} className="flex items-center justify-between">
            <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} onClick={() => onElementClick?.(a)} className={`px-2 py-1 rounded text-xs ${pattern.elements.includes(a) ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'}`}>
              {a}
            </framer_motion_1.motion.button>
            <div className="h-px w-8 bg-gray-300"/>
            <framer_motion_1.motion.button whileHover={{ scale: 1.05 }} onClick={() => onElementClick?.(b)} className={`px-2 py-1 rounded text-xs ${pattern.elements.includes(b) ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'}`}>
              {b}
            </framer_motion_1.motion.button>
          </div>))}
      </div>
    </div>);
};

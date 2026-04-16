"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BiasPatternList = void 0;
const react_1 = __importDefault(require("react"));
const BiasPatternList = ({ patterns, selectedPatternId, onPatternSelect, className = '' }) => {
    const getBiasImpactColor = (impact) => {
        if (impact >= 0.8)
            return 'text-purple-600 bg-purple-50';
        if (impact >= 0.6)
            return 'text-indigo-600 bg-indigo-50';
        return 'text-blue-600 bg-blue-50';
    };
    const getBiasIcon = (category) => {
        switch (category.toLowerCase()) {
            case 'confirmation':
                return (<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>);
            case 'anchoring':
                return (<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
          </svg>);
            default:
                return (<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>);
        }
    };
    return (<div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Cognitive Bias Patterns</h3>
      {patterns.length === 0 ? (<div className="text-center py-8 text-gray-500">
          No bias patterns detected
        </div>) : (<div className="space-y-4">
          {patterns.map(pattern => (<div key={pattern.id} className={`
                p-4 rounded-lg cursor-pointer transition-colors
                ${selectedPatternId === pattern.id ? 'ring-2 ring-purple-500' : ''}
                hover:bg-gray-50
              `} onClick={() => onPatternSelect?.(pattern.id)}>
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg ${getBiasImpactColor(pattern.impact)}`}>
                  {getBiasIcon(pattern.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      {pattern.name}
                    </p>
                    <span className={`
                      inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${getBiasImpactColor(pattern.impact)}
                    `}>
                      {pattern.category}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    {pattern.description}
                  </p>
                  <div className="mt-3">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Mitigation Strategies:</h4>
                    <ul className="list-disc list-inside text-sm text-gray-500 space-y-1">
                      {pattern.mitigationStrategies.map((strategy, index) => (<li key={index}>{strategy}</li>))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>))}
        </div>)}
    </div>);
};
exports.BiasPatternList = BiasPatternList;

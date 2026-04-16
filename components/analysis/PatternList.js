"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatternList = void 0;
const react_1 = __importDefault(require("react"));
const PatternList = ({ patterns, selectedPatternId, onPatternSelect, className = '' }) => {
    const getPatternSeverityColor = (confidence) => {
        if (confidence >= 0.8)
            return 'text-red-600 bg-red-50';
        if (confidence >= 0.6)
            return 'text-yellow-600 bg-yellow-50';
        return 'text-blue-600 bg-blue-50';
    };
    const getPatternIcon = (type) => {
        switch (type.toLowerCase()) {
            case 'cyclic_dependency':
                return (<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>);
            case 'hub':
                return (<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v-4m0 0h4m-4 0H8m12 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>);
            default:
                return (<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
          </svg>);
        }
    };
    return (<div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Detected Patterns</h3>
      {patterns.length === 0 ? (<div className="text-center py-8 text-gray-500">
          No patterns detected
        </div>) : (<div className="space-y-4">
          {patterns.map(pattern => (<div key={pattern.id} className={`
                p-4 rounded-lg cursor-pointer transition-colors
                ${selectedPatternId === pattern.id ? 'ring-2 ring-blue-500' : ''}
                ${pattern.affected_domains.length > 0 ? 'hover:bg-gray-50' : 'opacity-50 cursor-not-allowed'}
              `} onClick={() => {
                    if (pattern.affected_domains.length > 0) {
                        onPatternSelect?.(pattern.id);
                    }
                }}>
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg ${getPatternSeverityColor(pattern.confidence)}`}>
                  {getPatternIcon(pattern.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      {pattern.name}
                    </p>
                    <span className={`
                      inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${getPatternSeverityColor(pattern.confidence)}
                    `}>
                      {Math.round(pattern.confidence * 100)}% confidence
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    {pattern.description}
                  </p>
                  {pattern.affected_domains.length > 0 && (<div className="mt-2 flex flex-wrap gap-2">
                      {pattern.affected_domains.slice(0, 3).map(domain => (<span key={domain} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
                          {domain}
                        </span>))}
                      {pattern.affected_domains.length > 3 && (<span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
                          +{pattern.affected_domains.length - 3} more
                        </span>)}
                    </div>)}
                </div>
              </div>
            </div>))}
        </div>)}
    </div>);
};
exports.PatternList = PatternList;

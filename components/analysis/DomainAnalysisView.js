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
exports.DomainAnalysisView = void 0;
const react_1 = __importStar(require("react"));
const PatternList_1 = require("./PatternList");
const MetricsDisplay_1 = require("./MetricsDisplay");
const DomainMap_1 = require("../visualization/DomainMap");
const DomainRelationships_1 = require("../visualization/DomainRelationships");
const DomainAnalysisView = ({ domains, patterns, metrics }) => {
    const [selectedDomainId, setSelectedDomainId] = (0, react_1.useState)(null);
    const [selectedPatternId, setSelectedPatternId] = (0, react_1.useState)(null);
    const handleDomainSelect = (0, react_1.useCallback)((domainId) => {
        setSelectedDomainId(domainId);
        setSelectedPatternId(null);
    }, []);
    const handlePatternSelect = (0, react_1.useCallback)((pattern) => {
        setSelectedPatternId(pattern.id);
        setSelectedDomainId(null);
    }, []);
    return (<div className="flex flex-col space-y-6 p-6">
      <div className="grid grid-cols-3 gap-6">
        {/* Left Column: Patterns and Metrics */}
        <div className="space-y-6">
          <PatternList_1.PatternList patterns={patterns} onPatternSelect={handlePatternSelect} selectedPatternId={selectedPatternId}/>
          <MetricsDisplay_1.MetricsDisplay metrics={metrics}/>
        </div>

        {/* Middle Column: Domain Map */}
        <div className="col-span-2">
          <DomainMap_1.DomainMap domains={domains} selectedDomainId={selectedDomainId} selectedPatternId={selectedPatternId} onDomainSelect={handleDomainSelect}/>
        </div>
      </div>

      {/* Bottom Row: Domain Relationships */}
      <div className="h-64">
        <DomainRelationships_1.DomainRelationships domains={domains} selectedDomain={selectedDomainId}/>
      </div>

      {/* Analysis Summary */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-xl font-semibold mb-4">Analysis Summary</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Total Domains:</span>
            <span className="font-medium">{domains.length}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Detected Patterns:</span>
            <span className="font-medium">{patterns.length}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Overall Health:</span>
            <span className={`font-medium ${metrics.stability >= 0.7 ? 'text-green-600' : 'text-yellow-600'}`}>
              {metrics.stability >= 0.7 ? 'Good' : 'Needs Improvement'}
            </span>
          </div>
        </div>
      </div>
    </div>);
};
exports.DomainAnalysisView = DomainAnalysisView;

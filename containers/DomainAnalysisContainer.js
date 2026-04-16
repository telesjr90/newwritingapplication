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
exports.DomainAnalysisContainer = void 0;
const react_1 = __importStar(require("react"));
const DomainMap_1 = require("../components/visualization/DomainMap");
const DomainRelationships_1 = require("../components/visualization/DomainRelationships");
const PatternList_1 = require("../components/analysis/PatternList");
const BiasPatternList_1 = require("../components/analysis/BiasPatternList");
const ProcessGraph_1 = require("../components/analysis/ProcessGraph");
const BeliefGraph_1 = require("../components/analysis/BeliefGraph");
const MetricsDisplay_1 = require("../components/analysis/MetricsDisplay");
const CognitiveMetrics_1 = require("../components/analysis/CognitiveMetrics");
const domainPatternDetection_1 = require("../services/domainPatternDetection");
const DomainAnalysisContainer = ({ initialData, className = '' }) => {
    const [domains, setDomains] = (0, react_1.useState)(initialData?.domains || []);
    const [selectedDomainId, setSelectedDomainId] = (0, react_1.useState)(null);
    const [patterns, setPatterns] = (0, react_1.useState)([]);
    const [selectedPatternId, setSelectedPatternId] = (0, react_1.useState)(null);
    const [processes, setProcesses] = (0, react_1.useState)(initialData?.processes || []);
    const [processEdges, setProcessEdges] = (0, react_1.useState)(initialData?.processEdges || []);
    const [beliefs, setBeliefs] = (0, react_1.useState)(initialData?.beliefs || []);
    const [beliefEdges, setBeliefEdges] = (0, react_1.useState)(initialData?.beliefEdges || []);
    (0, react_1.useEffect)(() => {
        if (domains.length > 0) {
            const detectedPatterns = (0, domainPatternDetection_1.analyzeDomainPatterns)(domains);
            setPatterns(detectedPatterns);
        }
    }, [domains]);
    const handleDomainSelect = (domainId) => {
        setSelectedDomainId(domainId);
        // Clear pattern selection when domain is selected
        setSelectedPatternId(null);
    };
    const handlePatternSelect = (patternId) => {
        setSelectedPatternId(patternId);
        // Find affected domains and highlight them
        const pattern = patterns.find(p => p.id === patternId);
        if (pattern && pattern.affected_domains.length > 0) {
            setSelectedDomainId(pattern.affected_domains[0]);
        }
    };
    return (<div className={`space-y-6 ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DomainMap_1.DomainMap domains={domains} selectedDomainId={selectedDomainId} onDomainSelect={handleDomainSelect}/>
        <DomainRelationships_1.DomainRelationships domains={domains} selectedDomainId={selectedDomainId} onDomainSelect={handleDomainSelect}/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PatternList_1.PatternList patterns={patterns} selectedPatternId={selectedPatternId} onPatternSelect={handlePatternSelect}/>
        <BiasPatternList_1.BiasPatternList patterns={patterns.filter(p => p.type === 'cognitive_bias')} selectedPatternId={selectedPatternId} onPatternSelect={handlePatternSelect}/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProcessGraph_1.ProcessGraph nodes={processes} edges={processEdges} selectedNodeId={selectedDomainId} onNodeSelect={handleDomainSelect}/>
        <BeliefGraph_1.BeliefGraph nodes={beliefs} edges={beliefEdges} selectedNodeId={selectedDomainId} onNodeSelect={handleDomainSelect}/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MetricsDisplay_1.MetricsDisplay domainMetrics={domains.find(d => d.id === selectedDomainId)?.metrics || {
            stability: 0,
            cohesion: 0,
            coupling: 0,
            complexity: 0,
            coverage: 0
        }} cognitiveMetrics={{
            clarity: 0.8,
            consistency: 0.7,
            adaptability: 0.75,
            rationality: 0.85,
            awareness: 0.7
        }}/>
        <CognitiveMetrics_1.CognitiveMetrics metrics={{
            clarity: 0.8,
            consistency: 0.7,
            adaptability: 0.75,
            rationality: 0.85,
            awareness: 0.7
        }}/>
      </div>
    </div>);
};
exports.DomainAnalysisContainer = DomainAnalysisContainer;
